import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Timer } from '../static/js/timer.js';

describe('Timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('calls onTick with remaining seconds and completes', () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const timer = new Timer(3, onTick, onComplete);
    timer.start();

    vi.advanceTimersByTime(1000); // 1s
    expect(onTick).toHaveBeenLastCalledWith(2);

    vi.advanceTimersByTime(2000); // reach 0
    expect(onTick).toHaveBeenLastCalledWith(0);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('pauses and resumes keeping accurate remaining time', () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const timer = new Timer(5, onTick, onComplete);
    timer.start();

    vi.advanceTimersByTime(2000); // 3s remaining
    timer.pause();
    const remainingAfterPause = timer.getRemaining();
    expect(remainingAfterPause).toBe(3);

    vi.advanceTimersByTime(2000); // paused, no progress
    expect(timer.getRemaining()).toBe(3);

    timer.resume();
    vi.advanceTimersByTime(3000); // finish

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(timer.getState()).toBe('completed');
  });

  it('reset stops timer and restores duration', () => {
    const timer = new Timer(4);
    timer.start();
    vi.advanceTimersByTime(1500);

    timer.reset();
    expect(timer.getState()).toBe('idle');
    expect(timer.getRemaining()).toBe(4);

    // Ensure no further ticks after reset
    const onComplete = vi.fn();
    timer.onComplete = onComplete;
    vi.advanceTimersByTime(5000);
    expect(onComplete).not.toHaveBeenCalled();
  });
});
