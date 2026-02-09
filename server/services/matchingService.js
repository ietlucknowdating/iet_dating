import User from '../models/User.js';
import Match from '../models/Match.js';

// Extract keywords from bio for matching
const extractKeywords = (bio) => {
    const stopWords = ['i', 'me', 'my', 'am', 'a', 'an', 'the', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'also', 'like', 'love', 'looking', 'someone', 'person', 'who'];

    return bio
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(word => word.length > 3 && !stopWords.includes(word));
};

// Get year as number
const getYearNum = (year) => {
    const yearMap = {
        '1st Year': 1,
        '2nd Year': 2,
        '3rd Year': 3,
        '4th Year': 4,
        'Alumni': 5
    };
    return yearMap[year] || 3;
};

// Check if gender preferences match
const isGenderMatch = (user1, user2) => {
    const user1LikesUser2 =
        user1.interestedIn === 'both' ||
        user1.interestedIn === user2.gender;

    const user2LikesUser1 =
        user2.interestedIn === 'both' ||
        user2.interestedIn === user1.gender;

    return user1LikesUser2 && user2LikesUser1;
};

// Calculate match score between two users
const calculateMatchScore = (user1, user2) => {
    // Gender preference must match
    if (!isGenderMatch(user1, user2)) {
        return -1;
    }

    let score = 50; // Base score for compatible preferences

    // Same branch bonus (+15)
    if (user1.branch && user2.branch && user1.branch === user2.branch) {
        score += 15;
    }

    // Year proximity bonus
    if (user1.year && user2.year) {
        const yearDiff = Math.abs(getYearNum(user1.year) - getYearNum(user2.year));
        if (yearDiff === 0) score += 15;
        else if (yearDiff === 1) score += 10;
        else if (yearDiff === 2) score += 5;
    }

    // Bio keyword matching (+20 max)
    const keywords1 = extractKeywords(user1.bio);
    const keywords2 = extractKeywords(user2.bio);
    const commonKeywords = keywords1.filter(k => keywords2.includes(k));
    score += Math.min(commonKeywords.length * 5, 20);

    // Add small random factor to avoid ties
    score += Math.random() * 5;

    return Math.min(Math.round(score), 100);
};

// Run the matching algorithm
export const runMatchingAlgorithm = async () => {
    console.log('🎯 Starting matching algorithm...');

    // Get all verified, unmatched users
    const users = await User.find({
        isVerified: true,
        matchedWith: null
    });

    console.log(`📊 Found ${users.length} unmatched users`);

    // Calculate all possible match scores
    const potentialMatches = [];

    for (let i = 0; i < users.length; i++) {
        for (let j = i + 1; j < users.length; j++) {
            const score = calculateMatchScore(users[i], users[j]);
            if (score > 0) {
                potentialMatches.push({
                    user1: users[i],
                    user2: users[j],
                    score
                });
            }
        }
    }

    console.log(`💕 Found ${potentialMatches.length} potential matches`);

    // Sort by score (highest first)
    potentialMatches.sort((a, b) => b.score - a.score);

    // Greedy matching - take best available matches
    const matched = new Set();
    const finalMatches = [];

    for (const pm of potentialMatches) {
        const id1 = pm.user1._id.toString();
        const id2 = pm.user2._id.toString();

        if (!matched.has(id1) && !matched.has(id2)) {
            finalMatches.push(pm);
            matched.add(id1);
            matched.add(id2);

            // Update users
            await User.findByIdAndUpdate(pm.user1._id, {
                matchedWith: pm.user2._id,
                matchScore: pm.score
            });
            await User.findByIdAndUpdate(pm.user2._id, {
                matchedWith: pm.user1._id,
                matchScore: pm.score
            });

            // Create match record
            await Match.create({
                user1: pm.user1._id,
                user2: pm.user2._id,
                matchScore: pm.score
            });
        }
    }

    const unmatchedCount = users.length - (finalMatches.length * 2);

    console.log(`✅ Created ${finalMatches.length} matches`);
    console.log(`⚠️ ${unmatchedCount} users remain unmatched`);

    return {
        totalUsers: users.length,
        totalMatches: finalMatches.length,
        unmatchedUsers: unmatchedCount,
        averageScore: finalMatches.length > 0
            ? Math.round(finalMatches.reduce((s, m) => s + m.score, 0) / finalMatches.length)
            : 0
    };
};
