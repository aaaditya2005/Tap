import Room from "../models/room.model.js";
import RoomMessage from "../models/roomMessage.model.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { io } from "../lib/socket.js";

// Generate short room ID
const generateRoomId = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Generate random password
const generatePassword = () => {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
};

const validateNicknameForRoom = (members, nickname) => {
  const normalized = nickname.trim();

  return members.some(
    (member) => member.nickname.toLowerCase() === normalized.toLowerCase()
  );
};

// Create a new room
export const createRoom = async (req, res) => {
  try {
    const { durationMinutes, creatorNickname } = req.body;

    // Validate duration
    if (!durationMinutes || durationMinutes < 2 || durationMinutes > 20) {
      return res.status(400).json({ message: "Duration must be between 2 and 20 minutes" });
    }

    const trimmedNickname = String(creatorNickname || "").trim();
    if (!trimmedNickname) {
      return res.status(400).json({ message: "Creator nickname is required" });
    }

    if (trimmedNickname.length > 20) {
      return res.status(400).json({ message: "Nickname must be 1-20 characters" });
    }

    const roomId = generateRoomId();
    const password = generatePassword();
    const hashedPassword = await bcrypt.hash(password, 10);

    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);

    const newRoom = new Room({
      roomId,
      password: hashedPassword,
      durationMinutes,
      expiresAt,
      members: [
        {
          nickname: trimmedNickname,
          joinedAt: new Date(),
        },
      ],
    });

    await newRoom.save();

    // Return plain password (only shown once to creator)
    res.status(201).json({
      roomId,
      password, // Plain password only shown at creation
      durationMinutes,
      expiresAt,
      creatorNickname: trimmedNickname,
    });
  } catch (error) {
    console.error("Error creating room:", error);
    res.status(500).json({ message: "Failed to create room" });
  }
};

// Join a room with nickname
export const joinRoom = async (req, res) => {
  try {
    const { roomId, password, nickname } = req.body;

    if (!roomId || !password || !nickname) {
      return res.status(400).json({ message: "Room ID, password, and nickname are required" });
    }

    const trimmedNickname = nickname.trim();

    // Validate nickname length
    if (trimmedNickname.length < 1 || trimmedNickname.length > 20) {
      return res.status(400).json({ message: "Nickname must be 1-20 characters" });
    }

    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // Check if room is expired
    if (new Date() > room.expiresAt) {
      return res.status(400).json({ message: "Room has expired" });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, room.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    // Check if nickname already exists in room
    if (validateNicknameForRoom(room.members, trimmedNickname)) {
      return res.status(409).json({
        message: `Nickname "${trimmedNickname}" is already taken in this room. Please choose another.`,
      });
    }

    room.members.push({
      nickname: trimmedNickname,
      joinedAt: new Date(),
    });

    await room.save();

    io.to(roomId).emit("room-members-updated", {
      roomId,
      members: room.members.map((member) => ({
        nickname: member.nickname,
        joinedAt: member.joinedAt,
      })),
    });

    // All validations passed
    res.status(200).json({
      roomId,
      durationMinutes: room.durationMinutes,
      expiresAt: room.expiresAt,
      membersCount: room.members.length,
    });
  } catch (error) {
    console.error("Error joining room:", error);
    res.status(500).json({ message: "Failed to join room" });
  }
};

// Get room details
export const getRoomDetails = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (new Date() > room.expiresAt) {
      return res.status(400).json({ message: "Room has expired" });
    }

    // Return members without socketId
    const members = room.members.map((m) => ({
      nickname: m.nickname,
      joinedAt: m.joinedAt,
    }));

    res.status(200).json({
      roomId,
      durationMinutes: room.durationMinutes,
      expiresAt: room.expiresAt,
      members,
      createdAt: room.createdAt,
    });
  } catch (error) {
    console.error("Error fetching room details:", error);
    res.status(500).json({ message: "Failed to fetch room details" });
  }
};

export const leaveRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { nickname } = req.body || {};

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (nickname) {
      const normalizedNickname = nickname.trim();
      room.members = room.members.filter(
        (member) => member.nickname.toLowerCase() !== normalizedNickname.toLowerCase()
      );
    }

    await room.save();

    io.to(roomId).emit("room-members-updated", {
      roomId,
      members: room.members.map((member) => ({
        nickname: member.nickname,
        joinedAt: member.joinedAt,
      })),
    });

    res.status(200).json({
      message: "Left room successfully",
      membersCount: room.members.length,
      deleted: false,
    });
  } catch (error) {
    console.error("Error leaving room:", error);
    res.status(500).json({ message: "Failed to leave room" });
  }
};

// Get room messages
export const getRoomMessages = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const messages = await RoomMessage.find({ roomId }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
};

// Send message in room (Socket.IO will handle the real-time part)
export const sendRoomMessage = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { nickname, text, image } = req.body;

    if (!text && !image) {
      return res.status(400).json({ message: "Message text or image is required" });
    }

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (new Date() > room.expiresAt) {
      return res.status(400).json({ message: "Room has expired" });
    }

    const newMessage = new RoomMessage({
      roomId,
      nickname,
      text: text || null,
      image: image || null,
    });

    await newMessage.save();

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ message: "Failed to send message" });
  }
};

// Archive room messages (called before expiration)
export const archiveRoomMessages = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // Get all messages
    const messages = await RoomMessage.find({ roomId });

    // Copy to archive (in a real app, you might archive to cloud storage)
    // For now, we just mark them as archived
    await RoomMessage.updateMany(
      { roomId },
      { $set: { archived: true } },
      { multi: true }
    );

    // Mark room as archived
    await Room.updateOne({ roomId }, { $set: { archived: true } });

    res.status(200).json({
      message: "Room archived successfully",
      messageCount: messages.length,
    });
  } catch (error) {
    console.error("Error archiving room:", error);
    res.status(500).json({ message: "Failed to archive room" });
  }
};
