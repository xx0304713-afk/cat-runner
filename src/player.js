// player.js - Cat character control

const Player = {
    lane: 1,           // Current lane (0=left, 1=center, 2=right)
    x: LANE_CENTERS[1], // Current x position
    y: PLAYER_Y,       // Fixed y position
    prevX: LANE_CENTERS[1],
    
    // Lane switching
    targetLane: 1,
    targetX: LANE_CENTERS[1],
    laneSwitchStart: 0,
    laneSwitchFrom: LANE_CENTERS[1],
    isSwitching: false,
    
    // Jumping
    isJumping: false,
    jumpStartTime: 0,
    jumpStartY: 0,
    jumpY: 0,          // Current jump offset (negative = up)
    
    // Lives & invincibility
    lives: INITIAL_LIVES,
    isInvincible: false,
    invincibleStart: 0,
    
    // Animation
    animFrame: 0,
    animTimer: 0,
    animInterval: 300,  // ms per frame (0.3 seconds for running)
    
    // Jump state tracking
    jumpState: 'idle',  // 'idle', 'crouching', 'jumping'
    crouchStartTime: 0,
    crouchDuration: 300,  // 蓄力时间 300ms
    
    // Visual
    visible: true,
    blinkTimer: 0,
    
    // Hit effect
    hitEffectTimer: 0,
    
    // Sprint
    isSprinting: false,

    init() {
        this.lane = 1;
        this.x = LANE_CENTERS[1];
        this.targetLane = 1;
        this.targetX = LANE_CENTERS[1];
        this.prevX = LANE_CENTERS[1];
        this.isSwitching = false;
        this.isJumping = false;
        this.jumpY = 0;
        this.lives = INITIAL_LIVES;
        this.isInvincible = false;
        this.animFrame = 0;
        this.animTimer = 0;
        this.visible = true;
        this.blinkTimer = 0;
        this.hitEffectTimer = 0;
        this.isSprinting = false;
        this.jumpState = 'idle';
        this.crouchStartTime = 0;
    },

    moveLeft() {
        if (this.targetLane > 0) {
            this.targetLane = this.targetLane - 1;
            this.startLaneSwitch();
        }
    },

    moveRight() {
        if (this.targetLane < LANE_COUNT - 1) {
            this.targetLane = this.targetLane + 1;
            this.startLaneSwitch();
        }
    },

    startLaneSwitch() {
        this.laneSwitchFrom = this.x;
        this.targetX = LANE_CENTERS[this.targetLane];
        this.laneSwitchStart = performance.now();
        this.isSwitching = true;
    },

    jump() {
        if (!this.isJumping && this.jumpState === 'idle') {
            // Start crouch phase
            this.jumpState = 'crouching';
            this.crouchStartTime = performance.now();
        }
    },

    setInvincible(duration) {
        this.isInvincible = true;
        this.invincibleStart = performance.now();
        this.blinkTimer = 0;
    },

    hit() {
        if (this.isInvincible) return false;
        this.lives--;
        this.setInvincible(INVINCIBLE_DURATION);
        this.hitEffectTimer = 300; // 300ms hit effect
        
        // Check for game over immediately
        if (this.lives <= 0) {
            if (typeof SceneManager !== 'undefined') {
                SceneManager.skipToNext();
            }
        }
        
        return true;
    },

    update(dt) {
        this.prevX = this.x;
        
        // Process input
        let input;
        while ((input = InputManager.consumeInput()) !== null) {
            switch (input.type) {
                case 'move_left':
                    this.moveLeft();
                    break;
                case 'move_right':
                    this.moveRight();
                    break;
                case 'jump':
                    this.jump();
                    break;
            }
        }
        
        // Sprint check
        this.isSprinting = InputManager.checkLongPress();
        
        // Update lane switching (ease-out)
        if (this.isSwitching) {
            const elapsed = performance.now() - this.laneSwitchStart;
            const t = Math.min(elapsed / LANE_SWITCH_DURATION, 1);
            const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
            this.x = this.laneSwitchFrom + (this.targetX - this.laneSwitchFrom) * eased;
            
            if (t >= 1) {
                this.x = this.targetX;
                this.lane = this.targetLane;
                this.isSwitching = false;
            }
        }
        
        // Update jump state machine
        if (this.jumpState === 'crouching') {
            const elapsed = performance.now() - this.crouchStartTime;
            if (elapsed >= this.crouchDuration) {
                // Transition from crouch to jumping
                this.jumpState = 'jumping';
                this.isJumping = true;
                this.jumpStartTime = performance.now();
                this.jumpStartY = this.y;
            }
        }
        
        // Update jumping (parabolic)
        if (this.isJumping) {
            const elapsed = performance.now() - this.jumpStartTime;
            const t = Math.min(elapsed / JUMP_DURATION, 1);
            // Parabola: 4h * t * (t-1) is negative for 0<t<1, meaning UP in screen coords
            this.jumpY = 4 * JUMP_HEIGHT * t * (t - 1);
            
            if (t >= 1) {
                this.isJumping = false;
                this.jumpY = 0;
                this.jumpState = 'idle';
            }
        }
        
        // Update invincibility
        if (this.isInvincible) {
            const elapsed = performance.now() - this.invincibleStart;
            this.blinkTimer += dt;
            this.visible = Math.floor(this.blinkTimer / 80) % 2 === 0; // Blink every 80ms
            
            if (elapsed >= INVINCIBLE_DURATION) {
                this.isInvincible = false;
                this.visible = true;
            }
        }
        
        // Update hit effect
        if (this.hitEffectTimer > 0) {
            this.hitEffectTimer -= dt;
        }
        
        // Update animation - adjust interval based on sprint speed
        const currentInterval = this.isSprinting ? 150 : 300;  // 150ms when sprinting, 300ms normally
        this.animTimer += dt;
        if (this.animTimer >= currentInterval) {
            this.animTimer -= currentInterval;
            this.animFrame = 1 - this.animFrame; // Toggle between 0 and 1
        }
    },

    // Get collision box
    getCollisionBox() {
        const currentY = this.y + this.jumpY;
        return {
            x: this.x - CAT_SIZE / 2,
            y: currentY - CAT_SIZE / 2 - 10, // Offset for head
            width: CAT_SIZE,
            height: CAT_SIZE + 10,
            centerX: this.x,
            centerY: currentY
        };
    },

    // Check if player is above a certain height (for jumping over obstacles)
    getJumpHeight() {
        return this.jumpY;
    },

    reset() {
        this.init();
    }
};
