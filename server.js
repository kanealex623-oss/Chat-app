const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve frontend
app.use(express.static("public"));

// Store users
const users = {};

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join
    socket.on("join", (username) => {
        if (!username) return;

        users[username] = socket.id;
        socket.username = username;

        console.log(username + " joined");
    });

    // Private message
    socket.on("private message", ({ to, message }) => {
        if (!to || !message) return;

        const targetSocket = users[to];

        if (targetSocket) {
            io.to(targetSocket).emit("private message", {
                from: socket.username,
                message: message
            });
        } else {
            console.log("User not found:", to);
        }
    });

    // Disconnect
    socket.on("disconnect", () => {
        if (socket.username) {
            console.log(socket.username + " disconnected");
            delete users[socket.username];
        } else {
            console.log("User disconnected:", socket.id);
        }
    });
});

// Start server
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});});
