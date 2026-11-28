/**
 * Audio Engine for Vigil Voice Interventions
 * Handles ElevenLabs audio stream playback and Web Speech fallback
 */

class AudioAlertEngine {
  private currentAudio: HTMLAudioElement | null = null;
  private audioContext: AudioContext | null = null;
  private isPlaying: boolean = false;
  private onPlaybackStateChange?: (playing: boolean) => void;

  setPlaybackListener(listener: (playing: boolean) => void) {
    this.onPlaybackStateChange = listener;
  }

  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    this.isPlaying = false;
    this.onPlaybackStateChange?.(false);
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Play dynamic voice warning from ElevenLabs or Web Speech API
   */
  async playVoiceWarning(text: string, severity: 'critical' | 'high' | 'medium' | 'safe' = 'critical'): Promise<void> {
    this.stop();
    this.isPlaying = true;
    this.onPlaybackStateChange?.(true);

    try {
      // 1. Try fetching ElevenLabs audio from backend
      const response = await fetch('/api/voice-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, severity }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (response.ok && contentType.includes('audio')) {
        const blob = await response.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        this.currentAudio = audio;

        audio.onended = () => {
          this.isPlaying = false;
          this.onPlaybackStateChange?.(false);
          URL.revokeObjectURL(audioUrl);
        };

        audio.onerror = () => {
          console.warn('[Vigil Audio] Error playing ElevenLabs stream, using speech synthesis fallback');
          this.playWebSpeechFallback(text);
        };

        await audio.play();
        return;
      }
    } catch (err) {
      console.warn('[Vigil Audio] Backend voice endpoint unreachable, using direct voice synthesis:', err);
    }

    // 2. High-clarity Web Speech API Fallback
    this.playWebSpeechFallback(text);
  }

  private playWebSpeechFallback(text: string) {
    if (!('speechSynthesis' in window)) {
      this.isPlaying = false;
      this.onPlaybackStateChange?.(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05; // slightly urgent pace
    utterance.pitch = 0.95; // authoritative tone
    utterance.volume = 1.0;

    // Pick best natural sounding English voice available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Daniel')) && v.lang.startsWith('en')
    ) || voices.find(v => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      this.isPlaying = false;
      this.onPlaybackStateChange?.(false);
    };

    utterance.onerror = () => {
      this.isPlaying = false;
      this.onPlaybackStateChange?.(false);
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const audioEngine = new AudioAlertEngine();
