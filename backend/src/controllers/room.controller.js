import Room from "../models/room.model.js";
import RoomMessage from "../models/roomMessage.model.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { io } from "../lib/socket.js";

const generateRoomId = () => Math.random().toString(36).substring(2, 8).toUpperCase();

const validateNicknameForRoom = (members, nickname) => {
  const normalized = nickname.trim();

  return members.some(
    (member) => member.nickname.toLowerCase() === normalized.toLowerCase()
  );
};

export const getLiveRooms = async (req, res) => {
  try {
    const rooms = await Room.find({
      expiresAt: { $gt: new Date() },
      archived: false,
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(
      rooms.map((room) => ({
        roomId: room.roomId,
        name: room.name,
        description: room.description || "",
        accessType: room.accessType,
        hasPassword: Boolean(room.password),
        creatorName: room.creatorName,
        membersCount: room.members?.length || 0,
        durationMinutes: room.durationMinutes,
        maxMembers: room.maxMembers || 10,
        currentMembers: room.members?.length || 0,
        isFull: (room.members?.length || 0) >= (room.maxMembers || 10),
        startAt: room.startAt,
        endAt: room.endAt,
        expiresAt: room.expiresAt,
        createdAt: room.createdAt,
      }))
    );
  } catch (error) {
    console.error("Error fetching live rooms:", error);
    res.status(500).json({ message: "Failed to fetch live rooms" });
  }
};

export const createRoom = async (req, res) => {
  try {
    const { name, description, durationMinutes, creatorNickname, password, accessType, maxMembers } = req.body;

    if (!durationMinutes || Number(durationMinutes) < 2 || Number(durationMinutes) > 180) {
      return res.status(400).json({ message: "Duration must be between 2 and 180 minutes" });
    }

    const safeMaxMembers = Number(maxMembers || 10);
    if (!Number.isFinite(safeMaxMembers) || safeMaxMembers < 2 || safeMaxMembers > 100) {
      return res.status(400).json({ message: "Room capacity must be between 2 and 100 members" });
    }

    const trimmedName = String(name || "").trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 60) {
      return res.status(400).json({ message: "Room name must be between 3 and 60 characters" });
    }

    const trimmedDescription = String(description || "").trim();
    if (trimmedDescription.length > 240) {
      return res.status(400).json({ message: "Room description must be under 240 characters" });
    }

    const trimmedNickname = String(creatorNickname || "").trim();
    if (!trimmedNickname) {
      return res.status(400).json({ message: "Creator nickname is required" });
    }

    const roomPassword = typeof password === "string" ? password.trim() : "";
    const finalAccessType = accessType === "private" || Boolean(roomPassword) ? "private" : "open";

    if (finalAccessType === "private" && roomPassword.length > 0 && roomPassword.length < 4) {
      return res.status(400).json({ message: "Private room password must be at least 4 characters" });
    }

    const roomId = generateRoomId();
    const hashedPassword = roomPassword ? await bcrypt.hash(roomPassword, 10) : "";
    const startAt = new Date();
    const expiresAt = new Date(startAt.getTime() + Number(durationMinutes) * 60 * 1000);

    const newRoom = new Room({
      roomId,
      name: trimmedName,
      description: trimmedDescription,
      creatorId: req.user._id,
      creatorName: trimmedNickname,
      accessType: finalAccessType,
      password: hashedPassword,
      plainPassword: roomPassword,
      durationMinutes: Number(durationMinutes),
      maxMembers: safeMaxMembers,
      startAt,
      expiresAt,
      endAt: expiresAt,
      members: [
        {
          userId: req.user._id,
          nickname: trimmedNickname,
          joinedAt: new Date(),
        },
      ],
    });

    await newRoom.save();

    res.status(201).json({
      roomId,
      name: trimmedName,
      description: trimmedDescription,
      accessType: finalAccessType,
      password: roomPassword || "",
      durationMinutes: Number(durationMinutes),
      startAt,
      endAt: expiresAt,
      expiresAt,
      creatorNickname: trimmedNickname,
    });
  } catch (error) {
    console.error("Error creating room:", error);
    res.status(500).json({ message: "Failed to create room" });
  }
};

export const joinRoom = async (req, res) => {
  try {
    const { roomId, password, nickname } = req.body;

    if (!roomId || !nickname) {
      return res.status(400).json({ message: "Room ID and nickname are required" });
    }

    const trimmedNickname = nickname.trim();

    if (trimmedNickname.length < 1 || trimmedNickname.length > 20) {
      return res.status(400).json({ message: "Nickname must be 1-20 characters" });
    }

    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (new Date() > room.expiresAt) {
      return res.status(400).json({ message: "Room has expired" });
    }

    if (room.accessType === "private" || room.password) {
      const roomPassword = typeof password === "string" ? password.trim() : "";
      if (!roomPassword) {
        return res.status(400).json({ message: "This room is private. Enter the password to join." });
      }

      const isPasswordValid = await bcrypt.compare(roomPassword, room.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid password" });
      }
    }

    if (validateNicknameForRoom(room.members, trimmedNickname)) {
      return res.status(409).json({
        message: `Nickname "${trimmedNickname}" is already taken in this room. Please choose another.`,
      });
    }

    if (room.members.length >= (room.maxMembers || 10)) {
      return res.status(400).json({
        message: `This room is full. Max capacity is ${room.maxMembers || 10} people including the owner.`,
      });
    }

    room.members.push({
      userId: req.user._id,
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

    res.status(200).json({
      roomId,
      name: room.name,
      description: room.description,
      accessType: room.accessType,
      durationMinutes: room.durationMinutes,
      maxMembers: room.maxMembers || 10,
      startAt: room.startAt,
      endAt: room.endAt,
      expiresAt: room.expiresAt,
      membersCount: room.members.length,
    });
  } catch (error) {
    console.error("Error joining room:", error);
    res.status(500).json({ message: "Failed to join room" });
  }
};

export const getRoomDetails = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId }).select("+plainPassword");

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (new Date() > room.expiresAt) {
      return res.status(400).json({ message: "Room has expired" });
    }

    const members = room.members.map((m) => ({
      nickname: m.nickname,
      joinedAt: m.joinedAt,
    }));

    const isOwner = req.user && room.creatorId && room.creatorId.toString() === req.user._id.toString();

    res.status(200).json({
      roomId,
      name: room.name,
      description: room.description,
      accessType: room.accessType,
      creatorName: room.creatorName,
      durationMinutes: room.durationMinutes,
      maxMembers: room.maxMembers || 10,
      startAt: room.startAt,
      endAt: room.endAt,
      expiresAt: room.expiresAt,
      members,
      createdAt: room.createdAt,
      hasPassword: Boolean(room.password),
      isOwner,
      ownerPassword: isOwner ? room.plainPassword || "" : undefined,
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

    if (room.creatorId && room.creatorId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Room owner cannot leave the room" });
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
