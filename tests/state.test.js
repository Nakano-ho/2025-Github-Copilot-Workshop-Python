import { describe, it, expect } from 'vitest';
import { PomodoroState, MODES } from '../static/js/state.js';

describe('PomodoroState', () => {
  it('returns durations per mode using defaults', () => {
    const state = new PomodoroState();
    expect(state.getDuration(MODES.FOCUS)).toBe(25 * 60);
    expect(state.getDuration(MODES.SHORT_BREAK)).toBe(5 * 60);
    expect(state.getDuration(MODES.LONG_BREAK)).toBe(15 * 60);
  });

  it('transitions focus -> short break -> focus -> long break after 4 sessions', () => {
    const state = new PomodoroState({ sessions_until_long: 2, duration_focus: 1, duration_short: 1, duration_long: 1 });

    // first focus completes -> short break
    let result = state.completeSession();
    expect(result.mode).toBe(MODES.SHORT_BREAK);

    // short break completes -> focus
    result = state.completeSession();
    expect(result.mode).toBe(MODES.FOCUS);

    // second focus completes -> long break (because sessions_until_long=2)
    result = state.completeSession();
    expect(result.mode).toBe(MODES.LONG_BREAK);
  });

  it('reset returns to initial state', () => {
    const state = new PomodoroState({ duration_focus: 1 });
    state.completeSession();
    state.completeSession();
    state.reset();

    const info = state.getState();
    expect(info.mode).toBe(MODES.FOCUS);
    expect(info.sessionsCompleted).toBe(0);
    expect(info.cycleCount).toBe(0);
  });
});
