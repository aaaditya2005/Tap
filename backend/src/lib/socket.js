import { Server } from "socket.io";
import http from "http";
import express from "express";

import { corsOptions } from "./cors.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: corsOptions,
});

export function getReceiverSocketId(userId) {
  return userId ? String(userId) : null;
}

// used to store online users {userId: Set(socketIds)}
const userSocketMap = {};

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId && userId !== "undefined" && userId !== "null") {
    const uId = String(userId);
    socket.join(uId);

    if (!userSocketMap[uId]) {
      userSocketMap[uId] = new Set();
    }
    userSocketMap[uId].add(socket.id);

    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("disconnect", () => {
      if (userSocketMap[uId]) {
        userSocketMap[uId].delete(socket.id);
        if (userSocketMap[uId].size === 0) {
          delete userSocketMap[uId];
        }
      }
      io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
  }
});

export { io, app, server };
