import { Timer } from './timer.js';
import { PomodoroState, MODES } from './state.js';
import { Storage } from './storage.js';

class PomodoroApp {
    constructor() {
        this.timer = null;
        this.state = new PomodoroState();
        this.initUI();
        this.restoreState();
    }

    initUI() {
        this.elements = {
            display: document.getElementById('timer-display'),
            modeIndicator: document.getElementById('current-mode'),
            nextMode: document.getElementById('next-mode'),
            sessionsCount: document.getElementById('sessions-count'),
            cycleCount: document.getElementById('cycle-count'),
            btnStart: document.getElementById('btn-start'),
            btnPause: document.getElementById('btn-pause'),
            btnReset: document.getElementById('btn-reset')
        };

        this.elements.btnStart.addEventListener('click', () => this.start());
        this.elements.btnPause.addEventListener('click', () => this.pause());
        this.elements.btnReset.addEventListener('click', () => this.reset());
    }

    restoreState() {
        const saved = Storage.load();
        if (saved && saved.remaining > 0) {
            // Restore logic will be implemented in Phase 5
            console.log('Saved state found, but restoration not yet implemented');
        }
        this.updateDisplay();
    }

    start() {
        if (this.timer && this.timer.getState() === 'paused') {
            this.timer.resume();
        } else {
            const duration = this.state.getDuration();
            this.timer = new Timer(
                duration,
                (remaining) => this.onTick(remaining),
                () => this.onComplete()
            );
            this.timer.start();
        }

        this.elements.btnStart.disabled = true;
        this.elements.btnPause.disabled = false;
    }

    pause() {
        if (this.timer) {
            this.timer.pause();
            this.elements.btnStart.disabled = false;
            this.elements.btnPause.disabled = true;
        }
    }

    reset() {
        if (this.timer) {
            this.timer.reset();
        }
        this.state.setMode(MODES.FOCUS);
        this.updateDisplay();
        this.elements.btnStart.disabled = false;
        this.elements.btnPause.disabled = true;
    }

    onTick(remaining) {
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        this.elements.display.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    onComplete() {
        const result = this.state.completeSession();
        this.updateStats();
        
        // Auto-start next session if enabled
        if (result.autoStart) {
            setTimeout(() => this.start(), 1000);
        } else {
            this.elements.btnStart.disabled = false;
            this.elements.btnPause.disabled = true;
        }
        
        this.updateDisplay();
    }

    updateDisplay() {
        const stateInfo = this.state.getState();
        const duration = this.state.getDuration();
        
        // Update mode indicator
        const modeNames = {
            [MODES.FOCUS]: '集中',
            [MODES.SHORT_BREAK]: '短い休憩',
            [MODES.LONG_BREAK]: '長い休憩'
        };
        this.elements.modeIndicator.textContent = modeNames[stateInfo.mode];
        this.elements.nextMode.textContent = modeNames[stateInfo.nextMode];
        
        // Update time display
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        this.elements.display.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        this.updateStats();
    }

    updateStats() {
        const stateInfo = this.state.getState();
        this.elements.sessionsCount.textContent = stateInfo.sessionsCompleted;
        this.elements.cycleCount.textContent = stateInfo.cycleCount;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroApp();
});
