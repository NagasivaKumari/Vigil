import { VoiceAlertRequest } from './types.ts';

// ElevenLabs default voice IDs:
// '21m00Tcm4TlvDq8ikWAM': Rachel (calm, authoritative female voice)
// 'pNInz6obpgDQGcFmaJgB': Adam (deep, assertive male security voice)
const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';

export class VoiceAlertService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY || '';
  }

  /**
   * Synthesize audio warning using ElevenLabs API
   */
  async synthesizeWarning(req: VoiceAlertRequest): Promise<{
    audioBuffer?: Buffer;
    contentType?: string;
    fallbackSpeechText: string;
    isElevenLabs: boolean;
  }> {
    const textToSpeak = req.text.trim();
    const voiceId = req.voiceId || DEFAULT_VOICE_ID;

    if (this.apiKey) {
      try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey,
            'Accept': 'audio/mpeg',
          },
          body: JSON.stringify({
            text: textToSpeak,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.75,
              similarity_boost: 0.85,
              style: 0.5,
              use_speaker_boost: true,
            },
          }),
        });

        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          return {
            audioBuffer: Buffer.from(arrayBuffer),
            contentType: 'audio/mpeg',
            fallbackSpeechText: textToSpeak,
            isElevenLabs: true,
          };
        } else {
          const errText = await response.text();
          console.warn('[Vigil ElevenLabs] API responded with error:', response.status, errText);
        }
      } catch (err) {
        console.warn('[Vigil ElevenLabs] Network/API call failed:', err);
      }
    }

    // Graceful fallback for client Web Speech API
    return {
      fallbackSpeechText: textToSpeak,
      isElevenLabs: false,
    };
  }
}
