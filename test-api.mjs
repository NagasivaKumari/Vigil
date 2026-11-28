async function test() {
  console.log('Testing /api/health...');
  const healthRes = await fetch('http://localhost:3001/api/health');
  console.log('Health:', await healthRes.json());

  console.log('\nTesting /api/scan with Safe target (https://jup.ag)...');
  const safeRes = await fetch('http://localhost:3001/api/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://jup.ag' }),
  });
  console.log('Safe Result:', await safeRes.json());

  console.log('\nTesting /api/scan with Drainer target (https://claim-airdrop-seeker.top/claim)...');
  const drainerRes = await fetch('http://localhost:3001/api/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://claim-airdrop-seeker.top/claim' }),
  });
  console.log('Drainer Result:', await drainerRes.json());

  console.log('\nTesting /api/voice-alert...');
  const voiceRes = await fetch('http://localhost:3001/api/voice-alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: 'Emergency alert from Vigil! High risk drainer script detected.',
      severity: 'critical',
    }),
  });
  console.log('Voice Alert response status:', voiceRes.status, 'Content-Type:', voiceRes.headers.get('content-type'));
}

test().catch(console.error);
