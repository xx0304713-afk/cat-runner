// collector.js - Behavior data collection system

const BehaviorCollector = {
    // Four dimension scores, initial 50, range 0-100
    scores: { d1: 50, d2: 50, d3: 50, d4: 50 },
    
    // Checkpoint trigger records (prevent duplicates)
    triggeredCheckpoints: new Set(),
    
    // Global statistics
    globalStats: {
        totalInputs: 0,
        totalJumps: 0,
        jumpsNearObstacle: 0,
        totalLateralMovement: 0,
        totalDistance: 0,
        collectiblesGathered: 0,
        collectiblesTotal: 0,
        safeZoneInputCounts: [],
        finalCollectionRate: 0,
    },
    
    // Sudden obstacle reaction tracking
    suddenObstacleAppearTime: null,
    
    // Game start time
    gameStartTime: 0,

    init() {
        this.scores = { d1: 50, d2: 50, d3: 50, d4: 50 };
        this.triggeredCheckpoints = new Set();
        this.globalStats = {
            totalInputs: 0,
            totalJumps: 0,
            jumpsNearObstacle: 0,
            totalLateralMovement: 0,
            totalDistance: 0,
            collectiblesGathered: 0,
            collectiblesTotal: 0,
            safeZoneInputCounts: [],
            finalCollectionRate: 0,
        };
        this.suddenObstacleAppearTime = null;
        this.gameStartTime = performance.now();
    },

    // Checkpoint trigger (with deduplication)
    triggerCheckpoint(id, dimension, delta) {
        if (this.triggeredCheckpoints.has(id)) return;
        this.triggeredCheckpoints.add(id);
        this.scores[dimension] = Math.max(0, Math.min(100, this.scores[dimension] + delta));
    },

    // Record sudden obstacle appearance time
    markSuddenObstacleAppear() {
        this.suddenObstacleAppearTime = performance.now();
    },

    // Record player reaction to sudden obstacle
    recordSuddenReaction(reactionTime, lateralDisplacement) {
        // Reaction time: < 400ms = fast, > 700ms = slow
        if (reactionTime < 400) this.scores.d4 += 2;
        else if (reactionTime > 700) this.scores.d4 -= 2;
        
        // Reaction magnitude: displacement > 1 lane width = large
        if (lateralDisplacement > LANE_WIDTH) this.scores.d4 += 1;
        else this.scores.d4 -= 1;
        
        this.scores.d4 = Math.max(0, Math.min(100, this.scores.d4));
    },

    // Called each frame to collect continuous data
    collectFrame(dt) {
        // Track lateral movement
        const lateralMove = ObstacleManager.getLateralMovement();
        this.globalStats.totalLateralMovement += lateralMove;
        
        // Track total distance
        this.globalStats.totalDistance += ObstacleManager.scrollSpeed * dt / 1000;
        
        // Track jump effectiveness
        if (Player.isJumping) {
            // Check if there's an obstacle nearby
            let nearObstacle = false;
            for (const obj of ObstacleManager.objects) {
                if ((obj.type === 'obstacle' || obj.type === 'sudden_obstacle') && 
                    Math.abs(obj.screenY - PLAYER_Y) < 100 &&
                    Math.abs(obj.x - Player.x) < LANE_WIDTH) {
                    nearObstacle = true;
                    break;
                }
            }
            if (nearObstacle) {
                this.globalStats.jumpsNearObstacle++;
            }
        }
    },

    // Final calculation (merge global data)
    finalize() {
        const gameDuration = performance.now() - this.gameStartTime;
        const stats = this.globalStats;
        
        // D3: Overall input frequency
        const inputRate = InputManager.totalInputCount / (gameDuration / 1000);
        if (inputRate > 3) this.scores.d3 += 3;
        else if (inputRate < 1.5) this.scores.d3 -= 3;
        
        // D3: Ineffective jump rate
        const totalJumps = InputManager.totalJumpCount;
        if (totalJumps > 0) {
            const ineffectiveRate = 1 - (stats.jumpsNearObstacle / totalJumps);
            if (ineffectiveRate > 0.5) this.scores.d3 += 2;
            else if (ineffectiveRate < 0.2) this.scores.d3 -= 2;
        }
        
        // D4: Overall lateral movement
        const avgLateral = stats.totalLateralMovement / (gameDuration / 1000);
        if (avgLateral > 150) this.scores.d4 += 1;
        else this.scores.d4 -= 1;
        
        // Collection rate for ending
        if (stats.collectiblesTotal > 0) {
            stats.finalCollectionRate = stats.collectiblesGathered / stats.collectiblesTotal;
        } else {
            stats.finalCollectionRate = 0;
        }
        
        // D3: Collection rate influence
        if (stats.finalCollectionRate > 0.7) {
            this.scores.d3 += 3;
        } else if (stats.finalCollectionRate < 0.3) {
            this.scores.d3 -= 3;
        }
        
        // Clamp all scores to 0-100
        for (let key in this.scores) {
            this.scores[key] = Math.max(0, Math.min(100, this.scores[key]));
        }
    },

    reset() {
        this.init();
    }
};
