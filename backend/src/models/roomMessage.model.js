import mongoose from "mongoose";

const roomMessageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      ref: "Room",
      required: true,
      index: true,
    },
    nickname: {
      type: String,
      required: true,
    },
    text: {
      type: String,
    },
    image: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: { expireAfterSeconds: 1200 }, // TTL: 20 minutes max
    },
  },
  { timestamps: true }
);

const RoomMessage = mongoose.model("RoomMessage", roomMessageSchema);

export default RoomMessage;
