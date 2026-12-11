// Background wedding song playback (/audio/wedding-song.mp3) + subtle temple bell chime.
// Never autoplays without an explicit user gesture; supports instant mute/unmute.

const BACKGROUND_SONG_SRC = '/audio/wedding-song.mp3';

class WeddingSoundEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private userMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const audio = new Audio(BACKGROUND_SONG_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.65;
      audio.addEventListener('play', () => {
        this.isPlaying = true;
      });
      audio.addEventListener('pause', () => {
        this.isPlaying = false;
      });
      this.audioEl = audio;
    }
    return this.audioEl;
  }

  public playTempleBell(): void {
    if (this.userMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bellGain = ctx.createGain();
    bellGain.gain.setValueAtTime(0.001, now);
    bellGain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    bellGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
    bellGain.connect(ctx.destination);

    const partials = [528, 1056, 1588];
    const weights = [1.0, 0.45, 0.22];

    partials.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const partialGain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      partialGain.gain.setValueAtTime(weights[idx] * 0.4, now);
      osc.connect(partialGain);
      partialGain.connect(bellGain);
      osc.start(now);
      osc.stop(now + 2.3);
    });
  }

  public startAmbience(force = false): boolean {
    if (this.userMuted && !force) {
      return false;
    }
    const audio = this.ensureAudio();
    if (!audio) return false;

    this.userMuted = false;
    audio.muted = false;

    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.isPlaying = false;
        });
      }
    }
    this.isPlaying = true;
    return true;
  }

  public stopAmbience(): boolean {
    this.userMuted = true;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.isPlaying = false;
    return false;
  }

  public toggleAmbience(): boolean {
    if (this.isPlaying) {
      return this.stopAmbience();
    }
    return this.startAmbience(true);
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public isUserMuted(): boolean {
    return this.userMuted;
  }
}

export const soundEngine = new WeddingSoundEngine();
