import express from "express";
import {
  createRoom,
  joinRoom,
  getRoomDetails,
  getRoomMessages,
  sendRoomMessage,
  archiveRoomMessages,
  leaveRoom,
} from "../controllers/room.controller.js";

const router = express.Router();

// Public routes (no auth needed)
router.post("/create", createRoom);
router.post("/join", joinRoom);
router.delete("/:roomId/leave", leaveRoom);
router.get("/:roomId", getRoomDetails);
router.get("/:roomId/messages", getRoomMessages);
router.post("/:roomId/messages", sendRoomMessage);
router.post("/:roomId/archive", archiveRoomMessages);

export default router;
