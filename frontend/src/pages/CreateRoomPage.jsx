import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, ArrowLeft, Lock, Globe } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import "./CreateRoomPage.css";

const CreateRoomPage = () => {
  const navigate = useNavigate();
  const { authUser } = useAuthStore();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    creatorNickname: authUser?.fullName || "",
    accessType: "open",
    password: "",
    durationMinutes: 30,
    maxMembers: 10,
  });
  const [isCreating, setIsCreating] = useState(false);
  const [roomCredentials, setRoomCredentials] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || formData.name.trim().length < 3) {
      toast.error("Room name must be at least 3 characters");
      return;
    }

    if (!formData.creatorNickname.trim()) {
      toast.error("Please enter your display name");
      return;
    }

    if (formData.accessType === "private" && formData.password.trim() && formData.password.trim().length < 4) {
      toast.error("Private room password must be at least 4 characters");
      return;
    }

    setIsCreating(true);

    try {
      const res = await axiosInstance.post("/rooms/create", {
        name: formData.name.trim(),
        description: formData.description.trim(),
        durationMinutes: Number(formData.durationMinutes),
        maxMembers: Number(formData.maxMembers),
        creatorNickname: formData.creatorNickname.trim(),
        accessType: formData.accessType,
        password: formData.accessType === "private" ? formData.password.trim() : "",
      });

      setRoomCredentials({
        ...res.data,
        creatorNickname: formData.creatorNickname.trim(),
      });
      toast.success("Room created!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create room");
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const handleEnterRoom = () => {
    localStorage.setItem("tap-room-session", JSON.stringify({
      roomId: roomCredentials.roomId,
      nickname: roomCredentials.creatorNickname,
      isOwner: true,
    }));
    window.dispatchEvent(new Event("room-session-updated"));

    navigate(`/room/chat/${roomCredentials.roomId}`, {
      state: { nickname: roomCredentials.creatorNickname },
    });
  };

  return (
    <div className="create-room-page">
      <button type="button" onClick={() => navigate("/room")} className="create-room-back-button">
        <ArrowLeft size={16} /> Back
      </button>

      {!roomCredentials ? (
        <div className="create-room-panel">
          <h2 className="create-room-header">Create a room</h2>
          <p className="create-room-subtitle">Build a live discussion room for logged-in users. Keep it open or protect it with a password.</p>

          <form onSubmit={handleCreateRoom} className="create-room-form">
            <div className="create-room-field">
              <label className="create-room-label">Room name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Evening Squad Chat"
                className="join-room-input"
                maxLength="60"
              />
            </div>

            <div className="create-room-field">
              <label className="create-room-label">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell people what this room is about"
                className="join-room-input create-room-textarea"
                maxLength="240"
              />
            </div>

            <div className="create-room-field">
              <label className="create-room-label">Your display name</label>
              <input
                type="text"
                name="creatorNickname"
                value={formData.creatorNickname}
                onChange={handleChange}
                placeholder="Enter your nickname"
                className="join-room-input"
                maxLength="20"
              />
            </div>

            <div className="create-room-field">
              <label className="create-room-label">Access</label>
              <div className="access-toggle">
                <button
                  type="button"
                  className={formData.accessType === "open" ? "access-option active" : "access-option"}
                  onClick={() => setFormData((prev) => ({ ...prev, accessType: "open", password: "" }))}
                >
                  <Globe size={14} /> Open to all
                </button>
                <button
                  type="button"
                  className={formData.accessType === "private" ? "access-option active" : "access-option"}
                  onClick={() => setFormData((prev) => ({ ...prev, accessType: "private" }))}
                >
                  <Lock size={14} /> Private
                </button>
              </div>
            </div>

            {formData.accessType === "private" && (
              <div className="create-room-field">
                <label className="create-room-label">Room password</label>
                <input
                  type="text"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Optional if left blank it stays open"
                  className="join-room-input"
                  maxLength="20"
                />
              </div>
            )}

            <div className="create-room-field">
              <label className="create-room-label">Capacity: {formData.maxMembers} people (including you)</label>
              <input
                type="range"
                min="2"
                max="100"
                value={formData.maxMembers}
                onChange={(e) => setFormData((prev) => ({ ...prev, maxMembers: Number(e.target.value) }))}
                className="create-room-range"
              />
              <div className="create-room-range-labels">
                <span>Small</span>
                <span>Large</span>
              </div>
            </div>

            <div className="create-room-field">
              <label className="create-room-label">Duration: {formData.durationMinutes} min</label>
              <input
                type="range"
                min="2"
                max="180"
                value={formData.durationMinutes}
                onChange={(e) => setFormData((prev) => ({ ...prev, durationMinutes: Number(e.target.value) }))}
                className="create-room-range"
              />
              <div className="create-room-range-labels">
                <span>Quick</span>
                <span>Long</span>
              </div>
            </div>

            <button type="submit" disabled={isCreating} className="primary-action-button">
              {isCreating ? "Creating..." : "Create Room"}
            </button>
          </form>
        </div>
      ) : (
        <div className="create-room-success">
          <h2 className="create-room-success-title">Room ready</h2>

          <div className="credentials-box">
            <div className="credential-row">
              <span className="credential-label">ROOM NAME</span>
              <div className="credential-display">
                <span className="credential-value">{roomCredentials.name}</span>
              </div>
            </div>

            <div className="credential-row">
              <span className="credential-label">ROOM ID</span>
              <div className="credential-display">
                <span className="credential-value">{roomCredentials.roomId}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(roomCredentials.roomId, "ID")}
                  className="copy-button"
                >
                  <Copy size={14} />
                </button>
              </div>
            </div>

            {roomCredentials.password && (
              <div className="credential-row">
                <span className="credential-label">PASSWORD</span>
                <div className="credential-display">
                  <span className="credential-value">{roomCredentials.password}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(roomCredentials.password, "Password")}
                    className="copy-button"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            )}

            <div className="credential-row">
              <span className="credential-label">ACCESS</span>
              <div className="credential-display">
                <span className="credential-value">{roomCredentials.accessType === "private" ? "Private" : "Open to all"}</span>
              </div>
            </div>

            <div className="credential-row">
              <span className="credential-label">CAPACITY</span>
              <div className="credential-display">
                <span className="credential-value">{roomCredentials.maxMembers} members total</span>
              </div>
            </div>

            <div className="credential-row">
              <span className="credential-label">START • END</span>
              <div className="credential-display">
                <span className="credential-value">
                  {new Date(roomCredentials.startAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  {' • '}
                  {new Date(roomCredentials.endAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          </div>

          <div className="notice-box">
            <p>{roomCredentials.accessType === "private" ? "Private room: share the ID and password with trusted people." : "Open room: anyone logged in can join without a password."}</p>
          </div>

          <button type="button" onClick={handleEnterRoom} className="primary-action-button">
            Enter Room
          </button>
        </div>
      )}
    </div>
  );
};

export default CreateRoomPage;
