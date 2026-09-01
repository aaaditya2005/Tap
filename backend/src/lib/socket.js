import { Server } from "socket.io";
import http from "http";
import express from "express";

import { corsOptions } from "./cors.js";
import RoomMessage from "../models/roomMessage.model.js";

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

  socket.on("join-room", (roomId) => {
    if (roomId) {
      socket.join(roomId);
    }
  });

  socket.on("leave-room", (roomId) => {
    if (roomId) {
      socket.leave(roomId);
    }
  });

  socket.on("send-room-message", async ({ roomId, nickname, text, image }) => {
    if (!roomId || (!text && !image)) return;

    try {
      const newMessage = new RoomMessage({
        roomId,
        nickname,
        text: text || null,
        image: image || null,
      });

      await newMessage.save();
      io.to(roomId).emit("room-message", newMessage);
    } catch (error) {
      console.error("Room socket message error:", error);
    }
  });
});

export { io, app, server };
