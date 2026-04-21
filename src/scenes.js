// scenes.js - Scene management (all scenes)

const SceneManager = {
    currentScene: null,
    scenes: {},
    chosenPath: null, // 'city' or 'rural'
    gameResult: null,
    
    register(name, scene) {
        this.scenes[name] = scene;
    },
    
    switchTo(name, transition) {
        if (transition === undefined) transition = 'fade';
        
        if (this.currentScene) {
            this.currentScene.exit();
        }
        
        if (transition === 'fade') {
            Engine.fadeToBlack(500, () => {
                this._currentSceneName = name;
                this.currentScene = this.scenes[name];
                if (this.currentScene) {
                    this.currentScene.enter();
                }
                Engine.fadeFromBlack(500);
            });
        } else {
            this._currentSceneName = name;
            this.currentScene = this.scenes[name];
            if (this.currentScene) {
                this.currentScene.enter();
            }
        }
    },
    
    skipToNext() {
        // Called when player loses all lives - show game over screen
        if (!this._currentSceneName) return;
        this.switchTo('gameover');
    },
    
    onSceneComplete() {
        const currentName = this._currentSceneName;
        
        if (currentName === 'suburban') {
            this.switchTo('fork');
        } else if (currentName === 'fork') {
            if (this.chosenPath === 'rural') {
                this.switchTo('rural');
            } else {
                this.switchTo('city');
            }
        } else if (currentName === 'city' || currentName === 'rural') {
            this.switchTo('ending');
        }
    },
    
    update(dt) {
        if (this.currentScene) {
            this.currentScene.update(dt);
        }
    },
    
    render(ctx) {
        if (this.currentScene) {
            this.currentScene.render(ctx);
        }
    },
    
    _currentSceneName: ''
};

// ===== TITLE SCENE =====
const TitleScene = {
    _startHandler: null,
    _bound: false,
    
    enter() {
        SceneManager._currentSceneName = 'title';
        this._bound = false;
        
        const startGame = (e) => {
            e.preventDefault();
            if (this._bound) return;
            this._bound = true;
            SceneManager.switchTo('tutorial', 'fade');
        };
        
        this._startHandler = startGame;
        Engine.canvas.addEventListener('touchstart', this._startHandler, { passive: false });
        Engine.canvas.addEventListener('mousedown', this._startHandler);
    },
    
    update(dt) {
        // Title animation
    },
    
    render(ctx) {
        Renderer.drawTitleScreen(ctx);
    },
    
    exit() {
        if (this._startHandler) {
            Engine.canvas.removeEventListener('touchstart', this._startHandler);
            Engine.canvas.removeEventListener('mousedown', this._startHandler);
        }
    }
};

// ===== TUTORIAL SCENE =====
const TutorialScene = {
    tutorialStep: 0,
    totalElapsed: 0,
    stepDurations: [2500, 2500, 2000], // Duration for each step
    maxTutorialTime: 8000, // Safety: force-end after 8 seconds
    scrollDistance: 0,
    scrollSpeed: SCROLL_SPEED_BASE,
    tutorialObstacles: [],
    started: false,
    transitioned: false,
    
    enter() {
        SceneManager._currentSceneName = 'tutorial';
        this.tutorialStep = 0;
        this.totalElapsed = 0;
        this.scrollDistance = 0;
        this.tutorialObstacles = [];
        this.started = true;
        this.transitioned = false;
        
        Player.init();
        BehaviorCollector.init();
        InputManager.reset();
        
        // Create tutorial obstacles - a low barrier that appears during step 1
        this.tutorialObstacles = [
            { type: 'obstacle', subtype: 'barrier_low', lane: 1, x: LANE_CENTERS[1], screenY: -100, isLow: true, width: 30, height: 20, collided: false }
        ];
    },
    
    update(dt) {
        if (!this.started || this.transitioned) return;
        
        this.totalElapsed += dt;
        
        // Safety: force-end tutorial after max time
        if (this.totalElapsed >= this.maxTutorialTime) {
            this.transitioned = true;
            this.started = false;
            SceneManager.switchTo('suburban', 'none');
            return;
        }
        
        // Advance tutorial step based on total elapsed time
        let newStep = 0;
        let accumulated = 0;
        for (let i = 0; i < this.stepDurations.length; i++) {
            accumulated += this.stepDurations[i];
            if (this.totalElapsed < accumulated) {
                newStep = i;
                break;
            }
            newStep = i + 1;
        }
        
        if (newStep !== this.tutorialStep) {
            this.tutorialStep = newStep;
        }
        
        // Tutorial complete when all steps done
        if (this.tutorialStep >= this.stepDurations.length) {
            this.transitioned = true;
            this.started = false;
            SceneManager.switchTo('suburban', 'none');
            return;
        }
        
        // Scroll
        const scrollDelta = this.scrollSpeed * dt / 1000;
        this.scrollDistance += scrollDelta;
        
        // Update player
        Player.update(dt);
        
        // Update tutorial obstacles
        for (const obj of this.tutorialObstacles) {
            obj.screenY += scrollDelta;
        }
    },
    
    render(ctx) {
        // Draw suburban background
        Renderer.drawSuburbanBg(ctx, this.scrollDistance);
        
        // Draw tutorial obstacles
        for (const obj of this.tutorialObstacles) {
            if (obj.screenY > -50 && obj.screenY < CANVAS_HEIGHT + 50) {
                Renderer.drawObstacle(ctx, obj);
            }
        }
        
        // Draw player
        let catState = 'idle';
        if (Player.jumpState === 'crouching') {
            catState = 'crouching';
        } else if (Player.isJumping) {
            catState = 'jumping';
        }
        Renderer.drawCat(ctx, Player.x, Player.y + Player.jumpY, Player.animFrame, catState);
        
        // Draw tutorial overlay
        if (this.tutorialStep < this.stepDurations.length) {
            Renderer.drawTutorial(ctx, this.tutorialStep);
        }
    },
    
    exit() {
        this.started = false;
    }
};

// ===== SUBURBAN SCENE =====
const SuburbanScene = {
    entered: false,
    
    enter() {
        SceneManager._currentSceneName = 'suburban';
        this.entered = true;
        
        ObstacleManager.init();
        ObstacleManager.setSequence(SUBURBAN_SEQUENCE, 'suburban');
    },
    
    update(dt) {
        if (!this.entered) return;
        
        Player.update(dt);
        ObstacleManager.update(dt);
        BehaviorCollector.collectFrame(dt);
    },
    
    render(ctx) {
        Renderer.drawSuburbanBg(ctx, ObstacleManager.scrollDistance);
        
        // Draw objects
        for (const obj of ObstacleManager.objects) {
            if (obj.screenY < -50 || obj.screenY > CANVAS_HEIGHT + 50) continue;
            
            switch (obj.type) {
                case 'obstacle':
                    Renderer.drawObstacle(ctx, obj);
                    break;
                case 'sudden_obstacle':
                    Renderer.drawSuddenObstacle(ctx, obj);
                    break;
                case 'collectible':
                    Renderer.drawCollectible(ctx, obj);
                    break;
                case 'curious_item':
                    Renderer.drawCuriousItem(ctx, obj);
                    break;
                case 'npc':
                    Renderer.drawNPC(ctx, obj);
                    break;
                case 'food':
                    Renderer.drawFood(ctx, obj);
                    break;
                case 'finish':
                    // Finish line
                    ctx.fillStyle = '#FFD700';
                    ctx.fillRect(0, obj.screenY - 5, CANVAS_WIDTH, 10);
                    ctx.fillStyle = '#FF4444';
                    for (let i = 0; i < CANVAS_WIDTH; i += 20) {
                        ctx.fillRect(i, obj.screenY - 5, 10, 10);
                    }
                    break;
            }
        }
        
        // Draw player
        let catState = 'idle';
        if (Player.jumpState === 'crouching') {
            catState = 'crouching';
        } else if (Player.isJumping) {
            catState = 'jumping';
        }
        Renderer.drawCat(ctx, Player.x, Player.y + Player.jumpY, Player.animFrame, catState);
        
        // Draw effects
        Renderer.drawHitEffects(ctx);
        Renderer.drawCollectAnimations(ctx);
        Renderer.drawFriendlyAnimations(ctx);
        Renderer.drawWarningFlash(ctx);
        
        // Draw HUD
        Renderer.drawHUD(ctx);
    },
    
    exit() {
        this.entered = false;
    }
};

// ===== FORK SCENE =====
const ForkScene = {
    forkProgress: 0,
    forkDuration: 4000,
    elapsed: 0,
    decided: false,
    scrollDistance: 0,
    scrollSpeed: SCROLL_SPEED_BASE * 0.5,
    centeringComplete: false,
    centeringDuration: 800, // Time to move to center lane
    decisionStartTime: 0, // Time when decision window opens
    decisionDelay: 500, // Delay before allowing decision (ms)
    
    enter() {
        SceneManager._currentSceneName = 'fork';
        this.forkProgress = 0;
        this.elapsed = 0;
        this.decided = false;
        this.scrollDistance = 0;
        this.centeringComplete = false;
        this.decisionStartTime = 0;
        
        // Force player to center lane
        if (Player.lane !== 1) {
            Player.targetLane = 1;
            Player.startLaneSwitch();
        } else {
            this.centeringComplete = true;
        }
        
        // Activate fork in obstacle manager
        ObstacleManager.forkActive = true;
        ObstacleManager.forkStartTime = performance.now();
        ObstacleManager.forkDecided = false;
    },
    
    update(dt) {
        this.elapsed += dt;
        this.forkProgress = Math.min(this.elapsed / 2000, 1);
        
        // Slow scroll
        const scrollDelta = this.scrollSpeed * dt / 1000;
        this.scrollDistance += scrollDelta;
        
        // Update player
        Player.update(dt);
        
        // Check if centering is complete
        if (!this.centeringComplete) {
            if (!Player.isSwitching) {
                this.centeringComplete = true;
                // Set decision start time after centering completes
                this.decisionStartTime = performance.now();
                // Reset fork start time after centering completes
                ObstacleManager.forkStartTime = performance.now();
            }
        }
        
        // Check fork decision only after centering is complete and delay has passed
        if (!this.decided && this.centeringComplete) {
            const timeSinceCentering = performance.now() - this.decisionStartTime;
            if (timeSinceCentering >= this.decisionDelay) {
                const decision = ObstacleManager.checkForkDecision();
                if (decision) {
                    this.decided = true;
                    SceneManager.chosenPath = decision;
                    
                    // Wait a moment then transition
                    setTimeout(() => {
                        SceneManager.onSceneComplete();
                    }, 500);
                }
            }
        }
        
        // Auto-decide after duration (only if centering is complete)
        if (!this.decided && this.centeringComplete && this.elapsed > this.forkDuration) {
            this.decided = true;
            SceneManager.chosenPath = 'city'; // Default
            // Use BehaviorCollector, not ObstacleManager
            BehaviorCollector.triggerCheckpoint('fork_path', 'd1', -3);
            BehaviorCollector.triggerCheckpoint('fork_social', 'd2', +1);
            
            setTimeout(() => {
                SceneManager.onSceneComplete();
            }, 500);
        }
        
        // Collect behavior data
        BehaviorCollector.collectFrame(dt);
    },
    
    render(ctx) {
        Renderer.drawSuburbanBg(ctx, this.scrollDistance);
        
        // Draw fork road
        Renderer.drawForkRoad(ctx, this.forkProgress);
        
        // Draw player
        let catState = 'idle';
        if (Player.jumpState === 'crouching') {
            catState = 'crouching';
        } else if (Player.isJumping) {
            catState = 'jumping';
        }
        Renderer.drawCat(ctx, Player.x, Player.y + Player.jumpY, Player.animFrame, catState);
        
        // Draw HUD
        Renderer.drawHUD(ctx);
    },
    
    exit() {
        ObstacleManager.forkActive = false;
    }
};

// ===== CITY SCENE =====
const CityScene = {
    entered: false,
    
    enter() {
        SceneManager._currentSceneName = 'city';
        this.entered = true;
        
        ObstacleManager.init();
        ObstacleManager.setSequence(CITY_SEQUENCE, 'city');
    },
    
    update(dt) {
        if (!this.entered) return;
        
        Player.update(dt);
        ObstacleManager.update(dt);
        BehaviorCollector.collectFrame(dt);
    },
    
    render(ctx) {
        Renderer.drawCityBg(ctx, ObstacleManager.scrollDistance);
        
        for (const obj of ObstacleManager.objects) {
            if (obj.screenY < -50 || obj.screenY > CANVAS_HEIGHT + 50) continue;
            
            switch (obj.type) {
                case 'obstacle':
                    Renderer.drawObstacle(ctx, obj);
                    break;
                case 'sudden_obstacle':
                    Renderer.drawSuddenObstacle(ctx, obj);
                    break;
                case 'collectible':
                    Renderer.drawCollectible(ctx, obj);
                    break;
                case 'curious_item':
                    Renderer.drawCuriousItem(ctx, obj);
                    break;
                case 'npc':
                    Renderer.drawNPC(ctx, obj);
                    break;
                case 'food':
                    Renderer.drawFood(ctx, obj);
                    break;
                case 'finish':
                    ctx.fillStyle = '#FFD700';
                    ctx.fillRect(0, obj.screenY - 5, CANVAS_WIDTH, 10);
                    ctx.fillStyle = '#FF4444';
                    for (let i = 0; i < CANVAS_WIDTH; i += 20) {
                        ctx.fillRect(i, obj.screenY - 5, 10, 10);
                    }
                    break;
            }
        }
        
        let catState = 'idle';
        if (Player.jumpState === 'crouching') {
            catState = 'crouching';
        } else if (Player.isJumping) {
            catState = 'jumping';
        }
        Renderer.drawCat(ctx, Player.x, Player.y + Player.jumpY, Player.animFrame, catState);
        Renderer.drawHitEffects(ctx);
        Renderer.drawCollectAnimations(ctx);
        Renderer.drawFriendlyAnimations(ctx);
        Renderer.drawWarningFlash(ctx);
        Renderer.drawHUD(ctx);
    },
    
    exit() {
        this.entered = false;
    }
};

// ===== RURAL SCENE =====
const RuralScene = {
    entered: false,
    
    enter() {
        SceneManager._currentSceneName = 'rural';
        this.entered = true;
        
        ObstacleManager.init();
        ObstacleManager.setSequence(RURAL_SEQUENCE, 'rural');
    },
    
    update(dt) {
        if (!this.entered) return;
        
        Player.update(dt);
        ObstacleManager.update(dt);
        BehaviorCollector.collectFrame(dt);
    },
    
    render(ctx) {
        Renderer.drawRuralBg(ctx, ObstacleManager.scrollDistance);
        
        for (const obj of ObstacleManager.objects) {
            if (obj.screenY < -50 || obj.screenY > CANVAS_HEIGHT + 50) continue;
            
            switch (obj.type) {
                case 'obstacle':
                    Renderer.drawObstacle(ctx, obj);
                    break;
                case 'sudden_obstacle':
                    Renderer.drawSuddenObstacle(ctx, obj);
                    break;
                case 'collectible':
                    Renderer.drawCollectible(ctx, obj);
                    break;
                case 'curious_item':
                    Renderer.drawCuriousItem(ctx, obj);
                    break;
                case 'npc':
                    Renderer.drawNPC(ctx, obj);
                    break;
                case 'food':
                    Renderer.drawFood(ctx, obj);
                    break;
                case 'finish':
                    ctx.fillStyle = '#FFD700';
                    ctx.fillRect(0, obj.screenY - 5, CANVAS_WIDTH, 10);
                    ctx.fillStyle = '#FF4444';
                    for (let i = 0; i < CANVAS_WIDTH; i += 20) {
                        ctx.fillRect(i, obj.screenY - 5, 10, 10);
                    }
                    break;
            }
        }
        
        let catState = 'idle';
        if (Player.jumpState === 'crouching') {
            catState = 'crouching';
        } else if (Player.isJumping) {
            catState = 'jumping';
        }
        Renderer.drawCat(ctx, Player.x, Player.y + Player.jumpY, Player.animFrame, catState);
        Renderer.drawHitEffects(ctx);
        Renderer.drawCollectAnimations(ctx);
        Renderer.drawFriendlyAnimations(ctx);
        Renderer.drawWarningFlash(ctx);
        Renderer.drawHUD(ctx);
    },
    
    exit() {
        this.entered = false;
    }
};

// ===== GAME OVER SCENE =====
const GameOverScene = {
    _clickHandler: null,
    _bound: false,
    elapsed: 0,
    
    enter() {
        SceneManager._currentSceneName = 'gameover';
        this._bound = false;
        this.elapsed = 0;
        
        // Wait a short moment before accepting input (prevent accidental skip)
        setTimeout(() => {
            if (this._bound) return;
            const restart = (e) => {
                e.preventDefault();
                if (this._bound) return;
                this._bound = true;
                // Reset player and go back to title
                Player.init();
                BehaviorCollector.init();
                InputManager.reset();
                SceneManager.switchTo('title', 'fade');
            };
            this._clickHandler = restart;
            Engine.canvas.addEventListener('touchstart', this._clickHandler, { passive: false });
            Engine.canvas.addEventListener('mousedown', this._clickHandler);
        }, 800);
    },
    
    update(dt) {
        this.elapsed += dt;
    },
    
    render(ctx) {
        Renderer.drawGameOver(ctx, this.elapsed);
    },
    
    exit() {
        if (this._clickHandler) {
            Engine.canvas.removeEventListener('touchstart', this._clickHandler);
            Engine.canvas.removeEventListener('mousedown', this._clickHandler);
            this._clickHandler = null;
        }
        this._bound = false;
    }
};

// ===== ENDING SCENE =====
const EndingScene = {
    phase: 'animation',
    animationElapsed: 0,
    animationDuration: 8000, // 4 images × 2 seconds each
    result: null,
    ending: null,
    scrollY: 0,
    _touchStartY: 0,
    _touchLastY: 0,
    _scrollVelocity: 0,
    _touchHandler: null,
    _touchMoveHandler: null,
    _touchEndHandler: null,
    currentImageIndex: 0,

    enter() {
        SceneManager._currentSceneName = 'ending';
        this.phase = 'animation';
        this.animationElapsed = 0;
        this.scrollY = 0;
        this._scrollVelocity = 0;
        this.currentImageIndex = 0;
        
        // Calculate result
        this.result = PersonalityCalculator.calculate(BehaviorCollector);
        this.ending = this.result.ending;
        SceneManager.gameResult = this.result;
        
        // Save to localStorage
        try {
            const history = JSON.parse(localStorage.getItem('cati_history') || '[]');
            history.push({
                date: new Date().toISOString(),
                breedCode: this.result.breedCode,
                breedName: this.result.breedInfo.name,
                ending: this.result.ending,
                scores: this.result.scores
            });
            localStorage.setItem('cati_history', JSON.stringify(history));
        } catch (e) {
            // Ignore storage errors
        }

        // Set up scroll touch handlers for result card
        this._touchHandler = (e) => {
            if (this.phase !== 'result') return;
            const t = e.touches[0];
            this._touchStartY = t.clientY;
            this._touchLastY = t.clientY;
            this._scrollVelocity = 0;
        };
        this._touchMoveHandler = (e) => {
            if (this.phase !== 'result') return;
            e.preventDefault();
            const t = e.touches[0];
            const dy = this._touchLastY - t.clientY;
            this._touchLastY = t.clientY;
            // Convert screen pixels to game pixels using engine scale
            const gameDy = Engine.scale > 0 ? dy / Engine.scale : dy;
            this._scrollVelocity = gameDy;
            this._applyScroll(gameDy);
        };
        this._touchEndHandler = () => {
            // momentum handled in update()
        };
        Engine.canvas.addEventListener('touchstart', this._touchHandler, { passive: true });
        Engine.canvas.addEventListener('touchmove', this._touchMoveHandler, { passive: false });
        Engine.canvas.addEventListener('touchend', this._touchEndHandler, { passive: true });

        // Mouse wheel scroll support (desktop)
        this._wheelHandler = (e) => {
            if (this.phase !== 'result') return;
            this._applyScroll(e.deltaY * 0.5);
        };
        Engine.canvas.addEventListener('wheel', this._wheelHandler, { passive: true });
    },

    _applyScroll(delta) {
        const maxScroll = Math.max(0, (Renderer._resultContentHeight || 0) - (CANVAS_HEIGHT - 80) + 40);
        this.scrollY = Math.max(0, Math.min(this.scrollY + delta, maxScroll));
    },
    
    update(dt) {
        if (this.phase === 'animation') {
            this.animationElapsed += dt;
            // Update current image index (each image lasts 2000ms)
            this.currentImageIndex = Math.floor(this.animationElapsed / 2000);
            
            if (this.animationElapsed >= this.animationDuration) {
                this.animationElapsed = this.animationDuration;
                this.phase = 'result';
            }
        }
        // Momentum scrolling decay
        if (this.phase === 'result' && Math.abs(this._scrollVelocity) > 0.5) {
            this._applyScroll(this._scrollVelocity * (dt / 16));
            this._scrollVelocity *= 0.92;
        }
    },
    
    render(ctx) {
        if (this.phase === 'animation') {
            Renderer.drawEndingAnimation(ctx, this.ending, this.currentImageIndex);
        } else {
            Renderer.drawResultCard(ctx, this.result, this.scrollY);
        }
    },
    
    exit() {
        if (this._touchHandler) Engine.canvas.removeEventListener('touchstart', this._touchHandler);
        if (this._touchMoveHandler) Engine.canvas.removeEventListener('touchmove', this._touchMoveHandler);
        if (this._touchEndHandler) Engine.canvas.removeEventListener('touchend', this._touchEndHandler);
        if (this._wheelHandler) Engine.canvas.removeEventListener('wheel', this._wheelHandler);
        this._touchHandler = null;
        this._touchMoveHandler = null;
        this._touchEndHandler = null;
        this._wheelHandler = null;
    }
};

// Register all scenes
SceneManager.register('title', TitleScene);
SceneManager.register('tutorial', TutorialScene);
SceneManager.register('suburban', SuburbanScene);
SceneManager.register('fork', ForkScene);
SceneManager.register('city', CityScene);
SceneManager.register('rural', RuralScene);
SceneManager.register('gameover', GameOverScene);
SceneManager.register('ending', EndingScene);
