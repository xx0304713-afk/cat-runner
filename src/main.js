// main.js - Game entry, initialization, global error handling

// Sound Manager (Web Audio API based with meow for collect)
const SoundManager = {
    audioContext: null,
    collectAudio: null,
    enabled: true,

    init() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
            this.collectAudio = new Audio();
            this.collectAudio.src = 'js/audio/meow.m4a';
            this.collectAudio.preload = 'auto';
        } catch (e) {
            this.enabled = false;
        }
    },

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    },

    playJump() {
        if (!this.enabled || !this.audioContext) return;
        try {
            const now = this.audioContext.currentTime;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } catch (e) { /* ignore audio errors */ }
    },

    playCollect() {
        if (!this.enabled || !this.collectAudio) return;
        try {
            this.collectAudio.currentTime = 0;
            this.collectAudio.play().catch(e => { /* ignore audio errors */ });
        } catch (e) { /* ignore audio errors */ }
    },

    playHit() {
        if (!this.enabled || !this.audioContext) return;
        try {
            const now = this.audioContext.currentTime;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        } catch (e) { /* ignore audio errors */ }
    },

    playFriendly() {
        if (!this.enabled || !this.audioContext) return;
        try {
            const now = this.audioContext.currentTime;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } catch (e) { /* ignore audio errors */ }
    }
};

// Global error handler
window.onerror = function(msg, url, line, col, error) {
    console.error('Global error:', msg, url, line, col, error);
    Engine.showError();
    return true;
};

window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    Engine.showError();
});

// Handle restart button click on result screen
// Use a flag to prevent double-firing from touch+click on mobile
let _resultClickHandled = false;

function handleResultInteraction(e) {
    if (SceneManager._currentSceneName !== 'ending') return;
    if (!EndingScene.result) return;
    if (EndingScene.phase !== 'result') return;
    
    // Prevent double-fire
    if (_resultClickHandled) {
        _resultClickHandled = false;
        return;
    }
    _resultClickHandled = true;
    setTimeout(() => { _resultClickHandled = false; }, 300);
    
    let clientX, clientY;
    
    if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
    } else if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    
    const gamePos = Engine.screenToGame(clientX, clientY);
    
    if (Renderer.isRestartButtonClicked(gamePos.x, gamePos.y)) {
        resetGame();
    }
}

function resetGame() {
    Player.reset();
    BehaviorCollector.reset();
    InputManager.reset();
    ObstacleManager.init();
    SceneManager.chosenPath = null;
    SceneManager.gameResult = null;
    SceneManager.switchTo('title', 'fade');
}

// Game initialization
async function initGame() {
    try {
        // Initialize engine
        Engine.init();
        
        // Initialize input
        InputManager.init(Engine.canvas);
        
        // Initialize sound
        SoundManager.init();
        
        // Load background images
        await BackgroundImages.loadImages();
        
        // Load cat animation images
        await CatImages.loadImages();
        
        // Load icon/obstacle images
        await IconImages.loadImages();
        
        // Preload cat breed images for result card
        Renderer.preloadCatImages();
        
        // Resume audio context on first interaction
        const resumeAudio = () => {
            SoundManager.resume();
            document.removeEventListener('touchstart', resumeAudio);
            document.removeEventListener('mousedown', resumeAudio);
        };
        document.addEventListener('touchstart', resumeAudio, { once: true });
        document.addEventListener('mousedown', resumeAudio, { once: true });
        
        // Add result screen interaction handlers
        // Use touchend for mobile (prevents 300ms delay) and click for desktop
        Engine.canvas.addEventListener('touchend', handleResultInteraction, { passive: false });
        Engine.canvas.addEventListener('click', handleResultInteraction);
        
        // Start with title scene
        SceneManager.switchTo('title', 'none');
        
        // Start game loop
        Engine.start();
        
        console.log('🐱 猫格跑酷 initialized!');
    } catch (e) {
        console.error('Initialization error:', e);
        Engine.showError();
    }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}
