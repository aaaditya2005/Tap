import express from "express";
import {
  createRoom,
  joinRoom,
  getLiveRooms,
  getRoomDetails,
  getRoomMessages,
  sendRoomMessage,
  archiveRoomMessages,
  leaveRoom,
} from "../controllers/room.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getLiveRooms);
router.post("/create", createRoom);
router.post("/join", joinRoom);
router.delete("/:roomId/leave", leaveRoom);
router.get("/:roomId", getRoomDetails);
router.get("/:roomId/messages", getRoomMessages);
router.post("/:roomId/messages", sendRoomMessage);
router.post("/:roomId/archive", archiveRoomMessages);

export default router;
