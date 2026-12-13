/** PracticeTimer — single source of truth for all practice intervals.
 *  Enforces: only ONE timer runs at a time (mutual exclusion).
 */
export type TimerState = 'idle' | 'duration' | 'activeSet' | 'rest' | 'switchSides';

export interface RestInfo {
  type: 'between-sets' | 'between-movements' | 'switch-sides' | 'get-ready';
  duration: number;
  remaining: number;
  nextMovementName?: string;
}

export interface ActiveSetInfo {
  duration: number;
  elapsed: number;
  remaining: number;
  isPaused: boolean;
}

export class PracticeTimer {
  // ── Reactive public state ──
  state = $state<TimerState>('idle');
  durationSeconds = $state(0);            // total practice duration
  restInfo = $state<RestInfo | null>(null);
  activeSetInfo = $state<ActiveSetInfo | null>(null);

  // ── Private interval refs ──
  #durationInterval: ReturnType<typeof setInterval> | null = null;
  #activeInterval: ReturnType<typeof setInterval> | null = null;
  #restInterval: ReturnType<typeof setInterval> | null = null;

  // ── Active set internals ──
  #activeSetElapsed = 0;
  #activeSetDuration = 0;
  #activeSetOnTick: ((elapsed: number, remaining: number) => void) | null = null;
  #activeSetOnComplete: (() => void) | null = null;
  #activeSetOnCountdown: (() => void) | null = null;
  #activeSetOnHalfway: (() => void) | null = null;
  #activeSetOnTenSecondsLeft: (() => void) | null = null;
  #activeSetCountdownPlayed = false;
  #activeSetHalfwayPlayed = false;
  #activeSetTenSecPlayed = false;

  // ── Rest internals ──
  #restType: 'between-sets' | 'between-movements' | 'switch-sides' | 'get-ready' = 'between-sets';
  #restNextMovementName = '';
  #restRemaining = 0;
  #restDuration = 0;
  #restOnTick: ((remaining: number) => void) | null = null;
  #restOnComplete: (() => void) | null = null;
  #restOnCountdown: (() => void) | null = null;

  // ── Pause ──
  isPaused = $state(false);

  // ── Duration timer (always runs once practice starts) ──
  startDuration() {
    if (this.#durationInterval) return;
    this.#durationInterval = setInterval(() => {
      if (!this.isPaused) {
        this.durationSeconds++;
      }
    }, 1000);
    this.state = 'duration';
  }

  stopDuration() {
    if (this.#durationInterval) {
      clearInterval(this.#durationInterval);
      this.#durationInterval = null;
    }
  }

  // ── Active set timer (counts UP to duration) ──
  startActiveSet(
    duration: number,
    onTick: (elapsed: number, remaining: number) => void,
    onComplete: () => void,
    onCountdown?: () => void,
    onHalfway?: () => void,
    onTenSecondsLeft?: () => void,
  ) {
    this.stopAll(); // MUTUAL EXCLUSION

    this.#activeSetDuration = duration;
    this.#activeSetElapsed = 0;
    this.#activeSetOnTick = onTick;
    this.#activeSetOnComplete = onComplete;
    this.#activeSetOnCountdown = onCountdown ?? null;
    this.#activeSetOnHalfway = onHalfway ?? null;
    this.#activeSetOnTenSecondsLeft = onTenSecondsLeft ?? null;
    this.#activeSetCountdownPlayed = false;
    this.#activeSetHalfwayPlayed = false;
    this.#activeSetTenSecPlayed = false;

    this.state = 'activeSet';
    this.#startActiveInterval();
  }

  #startActiveInterval() {
    if (this.#activeInterval) {
      clearInterval(this.#activeInterval);
      this.#activeInterval = null;
    }

    const initialRemaining = Math.max(0, this.#activeSetDuration - this.#activeSetElapsed);
    this.activeSetInfo = {
      duration: this.#activeSetDuration,
      elapsed: this.#activeSetElapsed,
      remaining: initialRemaining,
      isPaused: this.isPaused,
    };

    this.#activeSetOnTick?.(this.#activeSetElapsed, initialRemaining);

    this.#activeInterval = setInterval(() => {
      if (this.isPaused) return;

      this.#activeSetElapsed++;
      const remaining = Math.max(0, this.#activeSetDuration - this.#activeSetElapsed);

      if (
        this.#activeSetDuration >= 30 &&
        !this.#activeSetHalfwayPlayed &&
        this.#activeSetElapsed === Math.floor(this.#activeSetDuration / 2)
      ) {
        this.#activeSetHalfwayPlayed = true;
        this.#activeSetOnHalfway?.();
      }

      if (this.#activeSetDuration >= 20 && !this.#activeSetTenSecPlayed && remaining === 10) {
        this.#activeSetTenSecPlayed = true;
        this.#activeSetOnTenSecondsLeft?.();
      }

      if (remaining <= 3 && remaining > 0 && !this.#activeSetCountdownPlayed) {
        this.#activeSetCountdownPlayed = true;
        this.#activeSetOnCountdown?.();
      }

      this.activeSetInfo = {
        duration: this.#activeSetDuration,
        elapsed: this.#activeSetElapsed,
        remaining,
        isPaused: false,
      };

      this.#activeSetOnTick?.(this.#activeSetElapsed, remaining);

      if (this.#activeSetElapsed >= this.#activeSetDuration) {
        this.stopActiveSet();
        // Small delay for audio finish
        setTimeout(() => this.#activeSetOnComplete?.(), 500);
      }
    }, 1000);
  }

  stopActiveSet() {
    if (this.#activeInterval) {
      clearInterval(this.#activeInterval);
      this.#activeInterval = null;
    }
    this.activeSetInfo = null;
    if (this.state === 'activeSet') {
      this.state = 'idle';
    }
  }

  resetActiveSet() {
    if (!this.activeSetInfo || this.#activeSetDuration <= 0) return;

    this.#activeSetElapsed = 0;
    this.#activeSetCountdownPlayed = false;
    this.#activeSetHalfwayPlayed = false;
    this.#activeSetTenSecPlayed = false;

    this.#startActiveInterval();
  }

  adjustActiveSetDuration(delta: number): number | null {
    if (!this.activeSetInfo || this.state !== 'activeSet') return null;

    const newDuration = Math.max(5, this.#activeSetDuration + delta);
    this.#activeSetDuration = newDuration;
    const remaining = newDuration - this.#activeSetElapsed;

    if (remaining > 3) {
      this.#activeSetCountdownPlayed = false;
    }
    if (remaining > 10) {
      this.#activeSetTenSecPlayed = false;
    }
    if (newDuration >= 30 && this.#activeSetElapsed < Math.floor(newDuration / 2)) {
      this.#activeSetHalfwayPlayed = false;
    }

    if (remaining <= 0) {
      this.stopActiveSet();
      setTimeout(() => this.#activeSetOnComplete?.(), 200);
      return newDuration;
    }

    this.activeSetInfo = {
      duration: newDuration,
      elapsed: this.#activeSetElapsed,
      remaining,
      isPaused: this.isPaused,
    };
    return newDuration;
  }

  // ── Rest timer (counts DOWN) ──
  startRest(
    duration: number,
    type: 'between-sets' | 'between-movements' | 'switch-sides' | 'get-ready',
    nextMovementName: string = '',
    onTick?: (remaining: number) => void,
    onComplete?: () => void,
    onCountdown?: () => void,
  ) {
    this.stopAll(); // MUTUAL EXCLUSION

    this.#restType = type;
    this.#restNextMovementName = nextMovementName;
    this.#restDuration = duration;
    this.#restRemaining = duration;
    this.#restOnTick = onTick ?? null;
    this.#restOnComplete = onComplete ?? null;
    this.#restOnCountdown = onCountdown ?? null;

    this.restInfo = {
      type,
      duration,
      remaining: duration,
      nextMovementName,
    };

    this.state = type === 'switch-sides' ? 'switchSides' : 'rest';

    this.#restInterval = setInterval(() => {
      if (this.isPaused) return;

      this.#restRemaining--;

      this.restInfo = {
        type,
        duration: this.#restDuration,
        remaining: this.#restRemaining,
        nextMovementName,
      };

      this.#restOnTick?.(this.#restRemaining);

      if (this.#restRemaining === 3) {
        this.#restOnCountdown?.();
      }

      if (this.#restRemaining <= 0) {
        this.stopRest();
        this.#restOnComplete?.();
      }
    }, 1000);
  }

  adjustRestDuration(delta: number) {
    if (!this.restInfo || (this.state !== 'rest' && this.state !== 'switchSides')) return;

    this.#restRemaining = Math.max(0, this.#restRemaining + delta);
    this.#restDuration = Math.max(this.#restDuration, this.#restRemaining);

    if (this.#restRemaining <= 0) {
      this.skipRest();
      return;
    }

    this.restInfo = {
      type: this.#restType,
      duration: this.#restDuration,
      remaining: this.#restRemaining,
      nextMovementName: this.#restNextMovementName,
    };
  }

  stopRest() {
    if (this.#restInterval) {
      clearInterval(this.#restInterval);
      this.#restInterval = null;
    }
    this.restInfo = null;
    if (this.state === 'rest' || this.state === 'switchSides') {
      this.state = 'idle';
    }
  }

  skipRest() {
    this.stopRest();
    this.#restOnComplete?.();
  }

  // ── Pause / resume ──
  pause() {
    this.isPaused = true;
    if (this.activeSetInfo) {
      this.activeSetInfo = { ...this.activeSetInfo, isPaused: true };
    }
  }

  resume() {
    this.isPaused = false;
    if (this.activeSetInfo) {
      this.activeSetInfo = { ...this.activeSetInfo, isPaused: false };
    }
  }

  // ── Emergency stop ALL ──
  stopAll() {
    this.stopActiveSet();
    this.stopRest();
  }

  // ── Full cleanup (practice end) ──
  cleanup() {
    this.stopDuration();
    this.stopAll();
    this.state = 'idle';
    this.durationSeconds = 0;
    this.isPaused = false;
  }
}
