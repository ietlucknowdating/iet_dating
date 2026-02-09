import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";
import Match from "./models/Match.js";

const createTestMatch = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        // Create User A
        const userA = await User.create({
            nickname: "UserA_" + Math.random().toString(36).substr(2, 5),
            uniqueId: "TEST_A_" + Date.now() + Math.random().toString(36).substr(2, 5),
            username: "UserA_" + Date.now() + Math.random().toString(36).substr(2, 5),
            gender: "male",
            interestedIn: "female",
            bio: "I am a test user A",
            isVerified: true
        });

        // Create User B
        const userB = await User.create({
            nickname: "UserB_" + Math.random().toString(36).substr(2, 5),
            uniqueId: "TEST_B_" + Date.now() + Math.random().toString(36).substr(2, 5),
            username: "UserB_" + Date.now() + Math.random().toString(36).substr(2, 5),
            gender: "female",
            interestedIn: "male",
            bio: "I am a test user B",
            isVerified: true
        });

        console.log("Created Users:");
        console.log(`User A: ${userA.nickname} (UniqueId: ${userA.uniqueId})`);
        console.log(`User B: ${userB.nickname} (UniqueId: ${userB.uniqueId})`);

        // Create Match
        const match = await Match.create({
            user1: userA._id,
            user2: userB._id,
            matchScore: 99,
            chatEnabled: true,
            isRevealed: true // So we can chat immediately
        });

        // Update users to point to match
        userA.matchedWith = userB._id;
        userB.matchedWith = userA._id;
        await userA.save();
        await userB.save();

        console.log("Created Match:");
        console.log(`Match ID: ${match._id}`);

        const fs = await import('fs');
        const details = {
            userA: { uniqueId: userA.uniqueId, nickname: userA.nickname },
            userB: { uniqueId: userB.uniqueId, nickname: userB.nickname },
            matchId: match._id
        };
        fs.writeFileSync('match_details.json', JSON.stringify(details, null, 2));
        console.log("Details saved to match_details.json");

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        if (error.code === 11000) {
            console.error("Duplicate Key Error Details:", JSON.stringify(error.keyPattern, null, 2));
        }
        process.exit(1);
    }
};

createTestMatch();
