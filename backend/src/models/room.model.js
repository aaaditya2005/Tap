import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 240,
    },
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    creatorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    accessType: {
      type: String,
      enum: ["open", "private"],
      default: "open",
    },
    password: {
      type: String,
      default: "",
    },
    plainPassword: {
      type: String,
      default: "",
      select: false,
    },
    durationMinutes: {
      type: Number,
      min: 2,
      max: 180,
      required: true,
    },
    maxMembers: {
      type: Number,
      min: 2,
      max: 100,
      default: 10,
      required: true,
    },
    startAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
    endAt: {
      type: Date,
      required: true,
    },
    members: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        socketId: String,
        nickname: {
          type: String,
          required: true,
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    archived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Room = mongoose.model("Room", roomSchema);

export default Room;
