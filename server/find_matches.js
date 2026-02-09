import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";
import Match from "./models/Match.js";

const listMatches = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const matches = await Match.find({});
        console.log(`Found ${matches.length} matches.`);

        for (const match of matches) {
            const user1 = await User.findById(match.user1);
            const user2 = await User.findById(match.user2);

            console.log("--------------------------------------------------");
            console.log(`Match ID: ${match._id}`);
            console.log(`User 1: ${user1 ? user1.nickname : "Unknown"} (UniqueId: ${user1 ? user1.uniqueId : "N/A"})`);
            console.log(`User 2: ${user2 ? user2.nickname : "Unknown"} (UniqueId: ${user2 ? user2.uniqueId : "N/A"})`);
            console.log(`Chat Enabled: ${match.chatEnabled}`);
            console.log("--------------------------------------------------");
        }

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

listMatches();
