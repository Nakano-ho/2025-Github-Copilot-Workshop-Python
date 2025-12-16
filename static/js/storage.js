/*
 * LocalStorage wrapper for timer state persistence
 */

const STORAGE_KEY = 'pomodoro_state';

export class Storage {
    static save(state) {
        try {
            const data = {
                mode: state.mode,
                startTime: state.startTime,
                remaining: state.remaining,
                sessionsCompleted: state.sessionsCompleted,
                cycleCount: state.cycleCount,
                timestamp: Date.now()
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('Failed to save state:', error);
        }
    }

    static load() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return null;

            const parsed = JSON.parse(data);
            
            // Invalidate if too old (> 24 hours)
            const age = Date.now() - parsed.timestamp;
            if (age > 24 * 60 * 60 * 1000) {
                Storage.clear();
                return null;
            }

            return parsed;
        } catch (error) {
            console.error('Failed to load state:', error);
            Storage.clear();
            return null;
        }
    }

    static clear() {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error('Failed to clear state:', error);
        }
    }
}
