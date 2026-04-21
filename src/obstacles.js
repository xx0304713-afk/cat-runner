// obstacles.js - Obstacle and checkpoint management

const ObstacleManager = {
    objects: [],
    sequence: null,
    sequenceIndex: 0,
    scrollDistance: 0,
    scrollSpeed: SCROLL_SPEED_BASE,
    currentScene: null,
    
    // Safe zone tracking
    inSafeZone: false,
    safeZoneId: null,
    safeZoneInputCount: 0,
    safeZoneStartTime: 0,
    safeZoneEndDistance: 0,
    
    // Fork tracking
    forkActive: false,
    forkStartTime: 0,
    forkDecided: false,
    
    // Sudden obstacle tracking
    suddenObstacleActive: false,
    suddenObstacleAppearTime: 0,
    suddenObstaclePlayerX: 0,
    suddenObstacleFirstInput: false,
    suddenObstacleReactionRecorded: false,
    
    // Food choice tracking
    foodChoiceActive: null,
    foodChoiceDecided: false,
    
    // NPC tracking
    activeNPC: null,
    
    // Curious item tracking
    activeCuriousItems: [],
    
    // Warning flash
    warningFlashTimer: 0,
    warningFlashActive: false,
    
    // Hit effects
    hitEffects: [],
    
    // Collect animations
    collectAnimations: [],
    
    // Friendly interaction animations
    friendlyAnimations: [],

    init() {
        this.objects = [];
        this.sequence = null;
        this.sequenceIndex = 0;
        this.scrollDistance = 0;
        this.scrollSpeed = SCROLL_SPEED_BASE;
        this.currentScene = null;
        this.inSafeZone = false;
        this.safeZoneId = null;
        this.safeZoneInputCount = 0;
        this.safeZoneStartTime = 0;
        this.safeZoneEndDistance = 0;
        this.forkActive = false;
        this.forkStartTime = 0;
        this.forkDecided = false;
        this.suddenObstacleActive = false;
        this.suddenObstacleAppearTime = 0;
        this.suddenObstaclePlayerX = 0;
        this.suddenObstacleFirstInput = false;
        this.suddenObstacleReactionRecorded = false;
        this.foodChoiceActive = null;
        this.foodChoiceDecided = false;
        this.activeNPC = null;
        this.activeCuriousItems = [];
        this.warningFlashTimer = 0;
        this.warningFlashActive = false;
        this.hitEffects = [];
        this.collectAnimations = [];
        this.friendlyAnimations = [];
    },

    setSequence(sequence, scene) {
        this.sequence = sequence;
        this.sequenceIndex = 0;
        this.currentScene = scene;
        this.scrollDistance = 0;
        this.objects = [];
        this.forkActive = false;
        this.forkDecided = false;
        this.inSafeZone = false;
        this.suddenObstacleActive = false;
        this.foodChoiceActive = null;
        this.foodChoiceDecided = false;
    },

    update(dt) {
        // Update scroll speed
        if (Player.isSprinting) {
            this.scrollSpeed = SCROLL_SPEED_SPRINT;
        } else {
            this.scrollSpeed = SCROLL_SPEED_BASE;
        }
        
        // Update scroll distance
        const scrollDelta = this.scrollSpeed * dt / 1000;
        this.scrollDistance += scrollDelta;
        
        // Spawn new objects from sequence
        this.spawnFromSequence();
        
        // Update safe zone tracking
        this.updateSafeZone(dt);
        
        // Update warning flash
        if (this.warningFlashActive) {
            this.warningFlashTimer -= dt;
            if (this.warningFlashTimer <= 0) {
                this.warningFlashActive = false;
            }
        }
        
        // Update objects - they scroll DOWN the screen
        for (let i = this.objects.length - 1; i >= 0; i--) {
            const obj = this.objects[i];
            obj.screenY += scrollDelta;
            
            // Update object-specific logic
            this.updateObject(obj, dt);
            
            // Remove off-screen objects (past the bottom)
            if (obj.screenY > CANVAS_HEIGHT + 100) {
                this.onObjectPassed(obj);
                this.objects.splice(i, 1);
            }
        }
        
        // Update hit effects
        for (let i = this.hitEffects.length - 1; i >= 0; i--) {
            this.hitEffects[i].timer -= dt;
            if (this.hitEffects[i].timer <= 0) {
                this.hitEffects.splice(i, 1);
            }
        }
        
        // Update collect animations
        for (let i = this.collectAnimations.length - 1; i >= 0; i--) {
            const anim = this.collectAnimations[i];
            anim.timer -= dt;
            anim.y -= 1.5 * dt / 16;
            anim.x -= 0.5 * dt / 16;
            anim.scale = Math.max(0, anim.scale - 0.02 * dt / 16);
            if (anim.timer <= 0) {
                this.collectAnimations.splice(i, 1);
            }
        }
        
        // Update friendly animations
        for (let i = this.friendlyAnimations.length - 1; i >= 0; i--) {
            this.friendlyAnimations[i].timer -= dt;
            if (this.friendlyAnimations[i].timer <= 0) {
                this.friendlyAnimations.splice(i, 1);
            }
        }
        
        // Check collisions
        this.checkCollisions();
        
        // Check sudden obstacle reaction
        this.checkSuddenObstacleReaction();
    },

    // Compute screenY from item's world position
    // item.y = scrollDistance at which object reaches the player (PLAYER_Y on screen)
    // screenY = scrollDistance - item.y + PLAYER_Y
    // When scrollDistance = item.y: screenY = PLAYER_Y (at player)
    // When scrollDistance = item.y - PLAYER_Y: screenY = 0 (top of screen)
    computeScreenY(itemY) {
        return this.scrollDistance - itemY + PLAYER_Y;
    },

    spawnFromSequence() {
        if (!this.sequence) return;
        
        while (this.sequenceIndex < this.sequence.length) {
            const item = this.sequence[this.sequenceIndex];
            
            // Calculate spawn threshold based on item type
            let spawnThreshold;
            if (item.type === 'safe_zone') {
                // Safe zones activate when the player enters them (use startY)
                spawnThreshold = item.startY;
            } else if (item.y !== undefined) {
                // Normal items spawn when they would appear near the top of the screen
                // screenY = scrollDistance - item.y + PLAYER_Y > -50
                // => scrollDistance > item.y - PLAYER_Y - 50
                spawnThreshold = item.y - PLAYER_Y - 50;
            } else {
                // Items without position info — skip them
                this.sequenceIndex++;
                continue;
            }
            
            if (this.scrollDistance >= spawnThreshold) {
                this.spawnItem(item);
                this.sequenceIndex++;
            } else {
                break;
            }
        }
    },

    spawnItem(item) {
        switch (item.type) {
            case 'obstacle':
                this.spawnObstacle(item);
                break;
            case 'collectible':
                this.spawnCollectible(item);
                break;
            case 'curious_item':
                this.spawnCuriousItem(item);
                break;
            case 'npc':
                this.spawnNPC(item);
                break;
            case 'sudden_obstacle':
                this.spawnSuddenObstacle(item);
                break;
            case 'food_choice':
                this.spawnFoodChoice(item);
                break;
            case 'safe_zone':
                this.activateSafeZone(item);
                break;
            case 'fork':
                this.activateFork(item);
                break;
            case 'finish':
                this.spawnFinish(item);
                break;
        }
    },

    spawnObstacle(item) {
        const screenY = this.computeScreenY(item.y);
        for (const lane of item.lanes) {
            this.objects.push({
                type: 'obstacle',
                subtype: item.subtype,
                lane: lane,
                x: LANE_CENTERS[lane],
                screenY: screenY,
                width: LANE_WIDTH * 0.7,
                height: item.height === OBSTACLE_LOW ? 25 : 50,
                isLow: item.height === OBSTACLE_LOW,
                isFatal: true,
                collided: false
            });
        }
    },

    spawnCollectible(item) {
        const screenY = this.computeScreenY(item.y);
        this.objects.push({
            type: 'collectible',
            lane: item.lane,
            x: LANE_CENTERS[item.lane],
            screenY: screenY,
            width: 20,
            height: 20,
            collected: false,
            bobOffset: Math.random() * Math.PI * 2
        });
        BehaviorCollector.globalStats.collectiblesTotal++;
    },

    spawnCuriousItem(item) {
        const screenY = this.computeScreenY(item.y);
        const obj = {
            type: 'curious_item',
            id: item.id,
            lane: item.lane,
            x: LANE_CENTERS[item.lane],
            screenY: screenY,
            width: 25,
            height: 25,
            collected: false,
            passed: false,
            bobOffset: Math.random() * Math.PI * 2,
            glowPhase: 0
        };
        this.objects.push(obj);
        this.activeCuriousItems.push(obj);
    },

    spawnNPC(item) {
        const screenY = this.computeScreenY(item.y);
        const obj = {
            type: 'npc',
            id: item.id,
            subtype: item.subtype,
            lane: item.lane,
            x: LANE_CENTERS[item.lane],
            screenY: screenY,
            width: 30,
            height: 40,
            isFatal: false,
            collided: false,
            passed: false,
            animPhase: 0
        };
        this.objects.push(obj);
        this.activeNPC = obj;
    },

    spawnSuddenObstacle(item) {
        // Warning flash first
        this.warningFlashActive = true;
        this.warningFlashTimer = 300;
        
        // Sudden obstacles appear at 1/3 screen height (much closer than normal)
        const screenY = CANVAS_HEIGHT * 0.33;
        
        const obj = {
            type: 'sudden_obstacle',
            id: item.id,
            subtype: item.subtype,
            lane: item.startLane !== undefined ? item.startLane : item.lane,
            startLane: item.startLane,
            endLane: item.endLane,
            x: item.startLane !== undefined ? LANE_CENTERS[item.startLane] : LANE_CENTERS[item.lane],
            targetX: item.endLane !== undefined ? LANE_CENTERS[item.endLane] : undefined,
            screenY: screenY,
            width: LANE_WIDTH * 0.8,
            height: 35,
            isFatal: true,
            isLow: false,
            collided: false,
            moveProgress: 0,
            moveSpeed: 1.5
        };
        this.objects.push(obj);
        
        // Track for reaction measurement
        this.suddenObstacleActive = true;
        this.suddenObstacleAppearTime = performance.now();
        this.suddenObstaclePlayerX = Player.x;
        this.suddenObstacleFirstInput = false;
        this.suddenObstacleReactionRecorded = false;
        BehaviorCollector.markSuddenObstacleAppear();
    },

    spawnFoodChoice(item) {
        const screenY = this.computeScreenY(item.y);
        
        // Left food
        this.objects.push({
            type: 'food',
            id: item.id + '_left',
            foodId: item.id,
            side: 'left',
            foodType: item.leftType,
            lane: 0,
            x: LANE_CENTERS[0],
            screenY: screenY,
            width: 25,
            height: 25,
            collected: false,
            paired: true
        });
        
        // Right food
        this.objects.push({
            type: 'food',
            id: item.id + '_right',
            foodId: item.id,
            side: 'right',
            foodType: item.rightType,
            lane: 2,
            x: LANE_CENTERS[2],
            screenY: screenY,
            width: 25,
            height: 25,
            collected: false,
            paired: true
        });
        
        this.foodChoiceActive = item;
        this.foodChoiceDecided = false;
    },

    activateSafeZone(item) {
        this.inSafeZone = true;
        this.safeZoneId = item.id;
        this.safeZoneInputCount = 0;
        this.safeZoneStartTime = performance.now();
        // Convert y-based safe zone to scrollDistance-based
        this.safeZoneEndDistance = item.endY;
    },

    updateSafeZone(dt) {
        if (this.inSafeZone) {
            // Count raw inputs during safe zone
            this.safeZoneInputCount += InputManager.rawInputThisFrame;
            
            // Check if safe zone ended
            if (this.scrollDistance >= this.safeZoneEndDistance) {
                const duration = (performance.now() - this.safeZoneStartTime) / 1000;
                const density = duration > 0 ? this.safeZoneInputCount / duration : 0;
                
                if (density > 2.0) {
                    BehaviorCollector.triggerCheckpoint(`safe_${this.safeZoneId}`, 'd3', +2);
                } else if (density < 0.5) {
                    BehaviorCollector.triggerCheckpoint(`safe_${this.safeZoneId}`, 'd3', -2);
                }
                
                BehaviorCollector.globalStats.safeZoneInputCounts.push({
                    id: this.safeZoneId,
                    density: density
                });
                
                this.inSafeZone = false;
                this.safeZoneId = null;
            }
        }
    },

    activateFork(item) {
        this.forkActive = true;
        this.forkStartTime = performance.now();
        this.forkDecided = false;
    },

    spawnFinish(item) {
        const screenY = this.computeScreenY(item.y);
        this.objects.push({
            type: 'finish',
            screenY: screenY,
            height: 10
        });
    },

    updateObject(obj, dt) {
        // Update sudden obstacle movement
        if (obj.type === 'sudden_obstacle' && obj.targetX !== undefined) {
            obj.moveProgress += dt / 1000 / obj.moveSpeed;
            if (obj.moveProgress > 1) obj.moveProgress = 1;
            const eased = obj.moveProgress < 0.5 
                ? 2 * obj.moveProgress * obj.moveProgress 
                : 1 - Math.pow(-2 * obj.moveProgress + 2, 2) / 2;
            obj.x = LANE_CENTERS[obj.startLane] + (LANE_CENTERS[obj.endLane] - LANE_CENTERS[obj.startLane]) * eased;
            obj.lane = obj.moveProgress > 0.5 ? obj.endLane : obj.startLane;
        }
        
        if (obj.type === 'curious_item') {
            obj.glowPhase += dt / 500;
        }
        
        if (obj.type === 'npc') {
            obj.animPhase += dt / 400;
        }
        
        if (obj.type === 'collectible' && !obj.collected) {
            obj.bobOffset += dt / 300;
        }
    },

    checkCollisions() {
        const playerBox = Player.getCollisionBox();
        const playerJumpH = Player.getJumpHeight();
        
        for (const obj of this.objects) {
            if (obj.collected || obj.collided) continue;
            
            // Check if object is in collision range vertically
            if (obj.screenY < playerBox.centerY - 40 || obj.screenY > playerBox.centerY + 40) continue;
            
            switch (obj.type) {
                case 'obstacle':
                case 'sudden_obstacle':
                    this.checkObstacleCollision(obj, playerBox, playerJumpH);
                    break;
                case 'collectible':
                    this.checkCollectibleCollision(obj, playerBox);
                    break;
                case 'curious_item':
                    this.checkCuriousItemCollision(obj, playerBox);
                    break;
                case 'npc':
                    this.checkNPCCollision(obj, playerBox);
                    break;
                case 'food':
                    this.checkFoodCollision(obj, playerBox);
                    break;
                case 'finish':
                    this.checkFinishCollision(obj);
                    break;
            }
        }
    },

    checkObstacleCollision(obj, playerBox, playerJumpH) {
        const objLeft = obj.x - obj.width / 2;
        const objRight = obj.x + obj.width / 2;
        const playerLeft = playerBox.centerX - CAT_SIZE / 2;
        const playerRight = playerBox.centerX + CAT_SIZE / 2;
        
        if (playerRight > objLeft + 5 && playerLeft < objRight - 5) {
            // Check if jumping over obstacle
            // For low obstacles: any meaningful jump height clears them
            // playerJumpH is negative when airborne (e.g. -80 at peak)
            if (Player.isJumping && playerJumpH < -5) {
                if (obj.isLow) {
                    // Low obstacles are always clearable by jumping
                    return;
                }
                // High obstacles can also be cleared if player is high enough
                if (playerJumpH < -30) {
                    return;
                }
            }
            
            // Collision!
            if (Player.hit()) {
                obj.collided = true;
                this.hitEffects.push({
                    x: playerBox.centerX,
                    y: playerBox.centerY,
                    timer: 300
                });
                
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playHit();
                }
            }
        }
    },

    checkCollectibleCollision(obj, playerBox) {
        if (obj.collected) return;
        
        const dist = Math.abs(obj.x - playerBox.centerX) + Math.abs(obj.screenY - playerBox.centerY);
        if (dist < 35) {
            obj.collected = true;
            BehaviorCollector.globalStats.collectiblesGathered++;
            
            this.collectAnimations.push({
                x: obj.x,
                y: obj.screenY,
                timer: 500,
                scale: 1
            });
            
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playCollect();
            }
        }
    },

    checkCuriousItemCollision(obj, playerBox) {
        if (obj.collected || obj.passed) return;
        
        const dist = Math.abs(obj.x - playerBox.centerX) + Math.abs(obj.screenY - playerBox.centerY);
        if (dist < 35) {
            obj.collected = true;
            BehaviorCollector.triggerCheckpoint(`curious_${obj.id}`, 'd1', +2);
            
            this.collectAnimations.push({
                x: obj.x,
                y: obj.screenY,
                timer: 500,
                scale: 1
            });
            
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playCollect();
            }
        }
    },

    checkNPCCollision(obj, playerBox) {
        if (obj.collided || obj.passed) return;
        
        const dist = Math.abs(obj.x - playerBox.centerX);
        if (dist < 35 && Math.abs(obj.screenY - playerBox.centerY) < 35) {
            obj.collided = true;
            BehaviorCollector.triggerCheckpoint(`npc_${obj.id}`, 'd2', +3);
            
            this.friendlyAnimations.push({
                x: (obj.x + playerBox.centerX) / 2,
                y: Math.min(obj.screenY, playerBox.centerY) - 30,
                timer: 1000
            });
            
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playFriendly();
            }
        }
    },

    checkFoodCollision(obj, playerBox) {
        if (obj.collected || this.foodChoiceDecided) return;
        
        const dist = Math.abs(obj.x - playerBox.centerX) + Math.abs(obj.screenY - playerBox.centerY);
        if (dist < 35) {
            obj.collected = true;
            this.foodChoiceDecided = true;
            
            if (obj.foodType === 'human') {
                BehaviorCollector.triggerCheckpoint(`food_${obj.foodId}`, 'd2', +2);
            } else {
                BehaviorCollector.triggerCheckpoint(`food_${obj.foodId}`, 'd2', -2);
            }
            
            // Remove paired food
            for (const other of this.objects) {
                if (other.type === 'food' && other.foodId === obj.foodId && other.id !== obj.id) {
                    other.collected = true;
                }
            }
            
            this.collectAnimations.push({
                x: obj.x,
                y: obj.screenY,
                timer: 500,
                scale: 1
            });
            
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playCollect();
            }
        }
    },

    checkFinishCollision(obj) {
        if (obj.screenY >= PLAYER_Y - 20 && !obj.reached) {
            obj.reached = true;
            SceneManager.onSceneComplete();
        }
    },

    onObjectPassed(obj) {
        if (obj.type === 'curious_item' && !obj.collected && !obj.passed) {
            obj.passed = true;
            BehaviorCollector.triggerCheckpoint(`curious_${obj.id}`, 'd1', -1);
            const idx = this.activeCuriousItems.indexOf(obj);
            if (idx >= 0) this.activeCuriousItems.splice(idx, 1);
        }
        
        if (obj.type === 'npc' && !obj.collided && !obj.passed) {
            obj.passed = true;
            BehaviorCollector.triggerCheckpoint(`npc_${obj.id}`, 'd2', -3);
            if (this.activeNPC === obj) this.activeNPC = null;
        }
        
        if (obj.type === 'food' && !obj.collected && !this.foodChoiceDecided) {
            const remaining = this.objects.filter(o => 
                o.type === 'food' && o.foodId === obj.foodId && !o.collected
            );
            
            if (remaining.length === 0) {
                BehaviorCollector.triggerCheckpoint(`food_${obj.foodId}`, 'd2', -1);
                BehaviorCollector.triggerCheckpoint(`food_${obj.foodId}_explore`, 'd1', -1);
                this.foodChoiceDecided = true;
            }
        }
        
        if (obj.type === 'sudden_obstacle') {
            this.suddenObstacleActive = false;
        }
    },

    checkSuddenObstacleReaction() {
        if (!this.suddenObstacleActive || this.suddenObstacleReactionRecorded) return;
        
        if (!this.suddenObstacleFirstInput && InputManager.rawInputThisFrame > 0) {
            this.suddenObstacleFirstInput = true;
            const reactionTime = performance.now() - this.suddenObstacleAppearTime;
            
            const appearX = this.suddenObstaclePlayerX;
            this.suddenObstacleReactionRecorded = true;
            
            setTimeout(() => {
                const totalDisp = Math.abs(Player.x - appearX);
                BehaviorCollector.recordSuddenReaction(reactionTime, totalDisp);
            }, 500);
        }
    },

    checkForkDecision() {
        if (!this.forkActive || this.forkDecided) return null;
        
        const decisionDuration = performance.now() - this.forkStartTime;
        
        let chosenPath = null;
        // Check if player has moved away from center lane to make a choice
        if (Player.lane === 0) {
            chosenPath = 'city';
        } else if (Player.lane === 2) {
            chosenPath = 'rural';
        }
        
        // Auto-decide after duration if still in center lane
        if (chosenPath === null && decisionDuration > 3000) {
            chosenPath = 'city';
        }
        
        if (chosenPath !== null) {
            this.forkDecided = true;
            
            if (chosenPath === 'rural') {
                BehaviorCollector.triggerCheckpoint('fork_path', 'd1', +3);
                BehaviorCollector.triggerCheckpoint('fork_social', 'd2', -1);
            } else {
                BehaviorCollector.triggerCheckpoint('fork_path', 'd1', -3);
                BehaviorCollector.triggerCheckpoint('fork_social', 'd2', +1);
            }
            
            if (decisionDuration < 1500) {
                BehaviorCollector.triggerCheckpoint('fork_speed', 'd1', +2);
            } else if (decisionDuration > 2500) {
                BehaviorCollector.triggerCheckpoint('fork_speed', 'd1', -2);
            }
            
            return chosenPath;
        }
        
        return null;
    },

    getLateralMovement() {
        return Math.abs(Player.x - Player.prevX);
    }
};
