// engine.js - Game loop, Canvas management, screen adaptation

const Engine = {
    canvas: null,
    ctx: null,
    scaleX: 1,
    scaleY: 1,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    lastTimestamp: 0,
    running: false,
    fadeAlpha: 0,
    fadeCallback: null,
    fading: false,
    fadeDirection: 0, // 1 = fading to black, -1 = fading from black
    fadeSpeed: 0,

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.resize(), 100);
        });
    },

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        // Calculate scale to fit the logical resolution
        this.scaleX = screenWidth / CANVAS_WIDTH;
        this.scaleY = screenHeight / CANVAS_HEIGHT;
        this.scale = Math.min(this.scaleX, this.scaleY);

        // Set canvas size to screen size * DPR for sharp rendering
        this.canvas.width = screenWidth * dpr;
        this.canvas.height = screenHeight * dpr;
        this.canvas.style.width = screenWidth + 'px';
        this.canvas.style.height = screenHeight + 'px';

        // Calculate offsets for centering
        this.offsetX = (screenWidth - CANVAS_WIDTH * this.scale) / 2;
        this.offsetY = (screenHeight - CANVAS_HEIGHT * this.scale) / 2;

        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(dpr, dpr);
    },

    start() {
        this.running = true;
        this.lastTimestamp = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    },

    stop() {
        this.running = false;
    },

    gameLoop(timestamp) {
        if (!this.running) return;

        try {
            const deltaTime = Math.min(timestamp - this.lastTimestamp, 50); // Cap at 50ms to avoid huge jumps
            this.lastTimestamp = timestamp;

            this.update(deltaTime);
            this.render();

            requestAnimationFrame((t) => this.gameLoop(t));
        } catch (e) {
            console.error('Game loop error:', e);
            this.showError();
        }
    },

    update(dt) {
        // Update fade transition
        if (this.fading) {
            this.fadeAlpha += this.fadeDirection * this.fadeSpeed * dt;
            if (this.fadeDirection === 1 && this.fadeAlpha >= 1) {
                this.fadeAlpha = 1;
                if (this.fadeCallback) {
                    this.fadeCallback();
                    this.fadeCallback = null;
                }
                this.fadeDirection = -1; // Start fading back
            } else if (this.fadeDirection === -1 && this.fadeAlpha <= 0) {
                this.fadeAlpha = 0;
                this.fading = false;
            }
        }

        // Update input
        if (typeof InputManager !== 'undefined') {
            InputManager.update(dt);
        }

        // Update current scene
        if (SceneManager.currentScene) {
            SceneManager.currentScene.update(dt);
        }
    },

    render() {
        const ctx = this.ctx;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        // Clear entire screen
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const dpr = window.devicePixelRatio || 1;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.restore();

        // Apply scaling and offset for game rendering
        ctx.save();
        ctx.translate(this.offsetX, this.offsetY);
        ctx.scale(this.scale, this.scale);

        // Clip to game area
        ctx.beginPath();
        ctx.rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.clip();

        // Render current scene
        if (SceneManager.currentScene) {
            SceneManager.currentScene.render(ctx);
        }

        // Render fade overlay
        if (this.fadeAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeAlpha})`;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }

        ctx.restore();

        // Fill areas outside game canvas with black
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);
        ctx.fillStyle = '#000';
        // Top
        if (this.offsetY > 0) {
            ctx.fillRect(0, 0, screenWidth, this.offsetY);
        }
        // Bottom
        const bottomY = this.offsetY + CANVAS_HEIGHT * this.scale;
        if (bottomY < screenHeight) {
            ctx.fillRect(0, bottomY, screenWidth, screenHeight - bottomY);
        }
        // Left
        if (this.offsetX > 0) {
            ctx.fillRect(0, 0, this.offsetX, screenHeight);
        }
        // Right
        const rightX = this.offsetX + CANVAS_WIDTH * this.scale;
        if (rightX < screenWidth) {
            ctx.fillRect(rightX, 0, screenWidth - rightX, screenHeight);
        }
        ctx.restore();
    },

    fadeToBlack(duration, callback) {
        this.fading = true;
        this.fadeAlpha = 0;
        this.fadeDirection = 1;
        this.fadeSpeed = 1 / duration;
        this.fadeCallback = callback;
    },

    fadeFromBlack(duration) {
        this.fadeDirection = -1;
        this.fadeSpeed = 1 / duration;
    },

    showError() {
        this.running = false;
        const overlay = document.getElementById('errorOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
    },

    // Convert screen coordinates to game coordinates
    screenToGame(screenX, screenY) {
        return {
            x: (screenX - this.offsetX) / this.scale,
            y: (screenY - this.offsetY) / this.scale
        };
    }
};
