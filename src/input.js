// input.js - Touch input system

const InputManager = {
    canvas: null,
    touchStartTime: 0,
    touchStartPos: { x: 0, y: 0 },
    isTouching: false,
    inputQueue: [],
    totalInputCount: 0,
    totalJumpCount: 0,
    longPressTriggered: false,
    isSprinting: false,
    mouseDown: false,
    mouseStartTime: 0,
    mouseStartPos: { x: 0, y: 0 },

    // Raw input tracking (before consumption) for behavior collection
    rawInputThisFrame: 0,
    rawJumpThisFrame: 0,
    _pendingRawInputs: 0,
    _pendingRawJumps: 0,

    init(canvas) {
        this.canvas = canvas;

        // Touch events
        canvas.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
        canvas.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
        canvas.addEventListener('touchend', (e) => this.onTouchEnd(e), { passive: false });
        canvas.addEventListener('touchcancel', (e) => this.onTouchEnd(e), { passive: false });

        // Mouse events (for desktop testing)
        canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));

        // Keyboard events (for desktop testing)
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
    },

    getGameCoords(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: (clientX - rect.left - Engine.offsetX) / Engine.scale,
            y: (clientY - rect.top - Engine.offsetY) / Engine.scale
        };
    },

    onTouchStart(e) {
        e.preventDefault();
        if (e.touches.length === 0) return;
        const touch = e.touches[0];
        const pos = this.getGameCoords(touch.clientX, touch.clientY);
        this.touchStartTime = performance.now();
        this.touchStartPos = { x: pos.x, y: pos.y };
        this.isTouching = true;
        this.longPressTriggered = false;
        this.isSprinting = false;
    },

    onTouchMove(e) {
        e.preventDefault();
    },

    onTouchEnd(e) {
        e.preventDefault();
        if (!this.isTouching) return;
        const touch = e.changedTouches[0];
        const pos = this.getGameCoords(touch.clientX, touch.clientY);
        const dt = performance.now() - this.touchStartTime;
        const dx = pos.x - this.touchStartPos.x;
        const dy = pos.y - this.touchStartPos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Check for swipe up (jump)
        if (dy < -30 && Math.abs(dy) / dt > 0.3) {
            this.inputQueue.push({ type: 'jump', time: performance.now() });
            this.totalJumpCount++;
            this._pendingRawJumps++;
        } else if (dt < 500 && dist < 30) {
            // Tap - left or right
            if (this.touchStartPos.x < CANVAS_WIDTH / 2) {
                this.inputQueue.push({ type: 'move_left', time: performance.now() });
            } else {
                this.inputQueue.push({ type: 'move_right', time: performance.now() });
            }
        }

        this.totalInputCount++;
        this._pendingRawInputs++;
        this.isTouching = false;
        this.isSprinting = false;
    },

    // Mouse events for desktop testing
    onMouseDown(e) {
        const pos = this.getGameCoords(e.clientX, e.clientY);
        this.mouseStartTime = performance.now();
        this.mouseStartPos = { x: pos.x, y: pos.y };
        this.mouseDown = true;
        this.longPressTriggered = false;
    },

    onMouseMove(e) {
        // Not used currently
    },

    onMouseUp(e) {
        if (!this.mouseDown) return;
        const pos = this.getGameCoords(e.clientX, e.clientY);
        const dt = performance.now() - this.mouseStartTime;
        const dx = pos.x - this.mouseStartPos.x;
        const dy = pos.y - this.mouseStartPos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Check for swipe up (jump)
        if (dy < -30 && Math.abs(dy) / dt > 0.3) {
            this.inputQueue.push({ type: 'jump', time: performance.now() });
            this.totalJumpCount++;
            this._pendingRawJumps++;
        } else if (dt < 500 && dist < 30) {
            // Tap
            if (this.mouseStartPos.x < CANVAS_WIDTH / 2) {
                this.inputQueue.push({ type: 'move_left', time: performance.now() });
            } else {
                this.inputQueue.push({ type: 'move_right', time: performance.now() });
            }
        }

        this.totalInputCount++;
        this._pendingRawInputs++;
        this.mouseDown = false;
    },

    onKeyDown(e) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            this.inputQueue.push({ type: 'move_left', time: performance.now() });
            this.totalInputCount++;
            this._pendingRawInputs++;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            this.inputQueue.push({ type: 'move_right', time: performance.now() });
            this.totalInputCount++;
            this._pendingRawInputs++;
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
            this.inputQueue.push({ type: 'jump', time: performance.now() });
            this.totalInputCount++;
            this.totalJumpCount++;
            this._pendingRawInputs++;
            this._pendingRawJumps++;
        }
    },

    // Check for long press (called each frame)
    checkLongPress() {
        if (this.isTouching && !this.longPressTriggered) {
            const dt = performance.now() - this.touchStartTime;
            if (dt > 500) {
                this.longPressTriggered = true;
                this.isSprinting = true;
            }
        }
        return this.isSprinting;
    },

    // Consume one input from queue
    consumeInput() {
        if (this.inputQueue.length > 0) {
            return this.inputQueue.shift();
        }
        return null;
    },

    // Called each frame - transfers raw input counts for this frame
    update(dt) {
        this.checkLongPress();
        this.rawInputThisFrame = this._pendingRawInputs;
        this.rawJumpThisFrame = this._pendingRawJumps;
        this._pendingRawInputs = 0;
        this._pendingRawJumps = 0;
    },

    reset() {
        this.inputQueue = [];
        this.totalInputCount = 0;
        this.totalJumpCount = 0;
        this.isTouching = false;
        this.isSprinting = false;
        this.longPressTriggered = false;
        this.rawInputThisFrame = 0;
        this.rawJumpThisFrame = 0;
        this._pendingRawInputs = 0;
        this._pendingRawJumps = 0;
    }
};
