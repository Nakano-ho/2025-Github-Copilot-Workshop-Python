/**
 * Timer class - pure logic for countdown timer
 * Uses Date.now() diff for accuracy even when backgrounded
 */
export class Timer {
    constructor(durationSeconds, onTick, onComplete) {
        this.duration = durationSeconds * 1000; // ms
        this.remaining = this.duration;
        this.onTick = onTick || (() => {});
        this.onComplete = onComplete || (() => {});
        this.intervalId = null;
        this.startTime = null;
        this.pausedAt = null;
        this.state = 'idle'; // idle | running | paused | completed
    }

    start() {
        if (this.state === 'running') return;
        
        this.state = 'running';
        this.startTime = Date.now();
        this.pausedAt = null;
        
        this._tick();
        this.intervalId = setInterval(() => this._tick(), 100);
    }

    pause() {
        if (this.state !== 'running') return;
        
        this.state = 'paused';
        this.pausedAt = Date.now();
        this._clearInterval();
    }

    resume() {
        if (this.state !== 'paused') return;
        
        const pauseDuration = Date.now() - this.pausedAt;
        this.startTime += pauseDuration;
        this.state = 'running';
        
        this._tick();
        this.intervalId = setInterval(() => this._tick(), 100);
    }

    reset() {
        this._clearInterval();
        this.remaining = this.duration;
        this.startTime = null;
        this.pausedAt = null;
        this.state = 'idle';
    }

    _tick() {
        const elapsed = Date.now() - this.startTime;
        this.remaining = Math.max(0, this.duration - elapsed);
        
        this.onTick(Math.ceil(this.remaining / 1000));
        
        if (this.remaining === 0) {
            this._clearInterval();
            this.state = 'completed';
            this.onComplete();
        }
    }

    _clearInterval() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    getRemaining() {
        return Math.ceil(this.remaining / 1000);
    }

    getState() {
        return this.state;
    }
}
