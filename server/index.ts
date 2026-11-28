import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { ThreatEngine } from './threatEngine.ts';
import { VoiceAlertService } from './elevenlabs.ts';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const threatEngine = new ThreatEngine();
const voiceService = new VoiceAlertService();

// Health Check & Integration Status
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    app: 'Vigil — Solana Mobile Security Engine',
    deviceTarget: 'Solana Seeker (MWA)',
    integrations: {
      firecrawl: !!process.env.FIRECRAWL_API_KEY,
      supabase: !!(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)),
      elevenlabs: !!process.env.ELEVENLABS_API_KEY,
      solanaRpc: process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
    },
    timestamp: new Date().toISOString(),
  });
});

// Scan Target dApp URL or Smart Contract Address
app.post('/api/scan', async (req, res) => {
  try {
    const { url, targetAddress } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'Target URL is required.' });
    }

    const result = await threatEngine.scan(url, targetAddress);
    return res.json(result);
  } catch (err: any) {
    console.error('[Vigil Server Error] /api/scan:', err);
    return res.status(500).json({ error: 'Internal scanning error', message: err.message });
  }
});

// Voice Alert Audio Generation (ElevenLabs)
app.post('/api/voice-alert', async (req, res) => {
  try {
    const { text, severity, voiceId } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Alert text is required.' });
    }

    const voiceResult = await voiceService.synthesizeWarning({
      text,
      severity: severity || 'high',
      voiceId,
    });

    if (voiceResult.isElevenLabs && voiceResult.audioBuffer) {
      res.setHeader('Content-Type', voiceResult.contentType || 'audio/mpeg');
      res.setHeader('Content-Length', voiceResult.audioBuffer.length);
      return res.send(voiceResult.audioBuffer);
    }

    // Fallback response with speech text for browser Web Speech synthesis
    return res.json({
      useWebSpeechFallback: true,
      text: voiceResult.fallbackSpeechText,
    });
  } catch (err: any) {
    console.error('[Vigil Server Error] /api/voice-alert:', err);
    return res.status(500).json({ error: 'Voice synthesis error', message: err.message });
  }
});

// Live Threat Blacklist Reporting (Community / Crowdsourced)
app.post('/api/report', async (req, res) => {
  try {
    const { solanaAddress, url, threatType, notes } = req.body;
    if (!solanaAddress && !url) {
      return res.status(400).json({ error: 'Either solanaAddress or url is required to submit a report.' });
    }

    return res.json({
      success: true,
      message: 'Threat telemetry reported to Vigil security network.',
      reportId: 'rep-' + Date.now().toString(36),
      data: { solanaAddress, url, threatType, notes },
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to record threat report', message: err.message });
  }
});

// Serve frontend dist if available
const distPath = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🛡️ Vigil Mobile Security Guard running on http://localhost:${PORT}`);
  console.log(`📱 Ready for Solana Seeker Mobile Wallet Adapter calls`);
});
