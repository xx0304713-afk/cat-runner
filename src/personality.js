// personality.js - Cat personality calculation and matching

const PersonalityCalculator = {
    // Calculate personality type from scores
    calculateCatPersonality(scores) {
        return {
            d1: scores.d1 >= 50 ? 'A' : 'S',  // Adventure / Stable
            d2: scores.d2 >= 50 ? 'A' : 'I',  // Affectionate / Independent (社交 / 独处)
            d3: scores.d3 >= 50 ? 'V' : 'L',  // Vivid / Lazy
            d4: scores.d4 >= 50 ? 'R' : 'C',  // Reactive / Calm
        };
    },

    // Get breed code from personality
    getBreedCode(personality) {
        return personality.d1 + personality.d2 + personality.d3 + personality.d4;
    },

    // Get breed info from code
    getBreedInfo(code) {
        return CAT_BREEDS[code] || CAT_BREEDS['SALC']; // Default to 布偶猫
    },

    // Determine ending based on scores
    determineEnding(collector) {
        const { d2 } = collector.scores;
        const collectionRate = collector.globalStats.finalCollectionRate;
        
        if (d2 >= 50 && collectionRate >= 0.6) return 'home';
        if (d2 >= 50) return 'adopted';
        return 'wanderer';
    },

    // Generate personality tags based on scores
    generateTags(scores, breedCode) {
        const breed = this.getBreedInfo(breedCode);
        return breed.tags;
    },

    // Generate personality description
    generateDescription(scores, breedCode) {
        const breed = this.getBreedInfo(breedCode);
        // Use the breed's full description text directly
        return breed.description || breed.tagline || '';
    },

    // Full calculation pipeline
    calculate(collector) {
        collector.finalize();
        
        const scores = { ...collector.scores };
        const personality = this.calculateCatPersonality(scores);
        const breedCode = this.getBreedCode(personality);
        const breedInfo = this.getBreedInfo(breedCode);
        const ending = this.determineEnding(collector);
        const tags = this.generateTags(scores, breedCode);
        const description = this.generateDescription(scores, breedCode);
        
        return {
            scores,
            personality,
            breedCode,
            breedInfo,
            ending,
            tags,
            description
        };
    }
};
