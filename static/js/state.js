/**
 * State management for Pomodoro cycles
 * Pure functions for mode transitions
 */

export const MODES = {
    FOCUS: 'focus',
    SHORT_BREAK: 'short_break',
    LONG_BREAK: 'long_break'
};

export class PomodoroState {
    constructor(settings = {}) {
        const defaults = {
            duration_focus: 25,
            duration_short: 5,
            duration_long: 15,
            auto_start: false,
            sessions_until_long: 4,
        };

        // Allow overrides via settings while keeping defaults
        this.settings = { ...defaults, ...settings };
        
        this.currentMode = MODES.FOCUS;
        this.sessionsCompleted = 0;
        this.cycleCount = 0;
    }

    getDuration(mode = null) {
        const targetMode = mode || this.currentMode;
        switch (targetMode) {
            case MODES.FOCUS:
                return this.settings.duration_focus * 60; // seconds
            case MODES.SHORT_BREAK:
                return this.settings.duration_short * 60;
            case MODES.LONG_BREAK:
                return this.settings.duration_long * 60;
            default:
                return this.settings.duration_focus * 60;
        }
    }

    getNextMode() {
        if (this.currentMode === MODES.FOCUS) {
            this.sessionsCompleted++;
            
            if (this.sessionsCompleted % this.settings.sessions_until_long === 0) {
                return MODES.LONG_BREAK;
            }
            return MODES.SHORT_BREAK;
        }
        
        // After any break, return to focus
        return MODES.FOCUS;
    }

    completeSession() {
        const nextMode = this.getNextMode();
        
        if (nextMode === MODES.LONG_BREAK) {
            this.cycleCount++;
        }
        
        this.currentMode = nextMode;
        return {
            mode: this.currentMode,
            duration: this.getDuration(),
            autoStart: this.settings.auto_start
        };
    }

    setMode(mode) {
        if (Object.values(MODES).includes(mode)) {
            this.currentMode = mode;
        }
    }

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
    }

    reset() {
        this.currentMode = MODES.FOCUS;
        this.sessionsCompleted = 0;
        this.cycleCount = 0;
    }

    getState() {
        return {
            mode: this.currentMode,
            sessionsCompleted: this.sessionsCompleted,
            cycleCount: this.cycleCount,
            nextMode: this.getNextMode()
        };
    }
}
