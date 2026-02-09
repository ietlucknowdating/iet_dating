import { io } from "socket.io-client";

const MATCH_ID = "6988f7668b37abc78f224cf8";
const USER_B_ID = "TEST_B_1770583910369n84gu";
const SERVER_URL = "http://localhost:5000";

console.log(`🤖 Simulating User B (${USER_B_ID}) connecting to ${SERVER_URL}...`);

const socket = io(SERVER_URL, {
    query: { uniqueId: USER_B_ID }
});

socket.on("connect", () => {
    console.log("✅ User B Connected!");

    console.log(`Joining match ${MATCH_ID}...`);
    socket.emit("join_chat", { matchId: MATCH_ID, uniqueId: USER_B_ID });
});

socket.on("error", (err) => {
    console.error("❌ Socket Error:", err);
});

socket.on("new_message", (msg) => {
    if (msg.senderUniqueId !== USER_B_ID) {
        console.log(`📩 Received message: "${msg.content}" from ${msg.senderUniqueId}`);

        // Simulate typing and reply
        console.log("Typing...");
        socket.emit("typing");

        setTimeout(() => {
            const replies = [
                "Hello there!",
                "I am a robot.",
                "How are you?",
                "This chat is working!",
                "Nice bubble color!",
                "WhatsApp style is cool."
            ];
            const reply = replies[Math.floor(Math.random() * replies.length)];

            console.log(`📤 Sending reply: "${reply}"`);
            socket.emit("send_message", { content: reply });
            socket.emit("stop_typing");
        }, 2000);
    }
});

socket.on("disconnect", () => {
    console.log("🔌 Disconnected.");
});
