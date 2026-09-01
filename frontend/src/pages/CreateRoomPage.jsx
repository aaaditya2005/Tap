import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import "./CreateRoomPage.css";

const CreateRoomPage = () => {
  const navigate = useNavigate();
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [nickname, setNickname] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [roomCredentials, setRoomCredentials] = useState(null);

  const handleCreateRoom = async (e) => {
    e.preventDefault();

    if (!nickname.trim()) {
      toast.error("Please enter your nickname");
      return;
    }

    setIsCreating(true);

    try {
      const res = await axiosInstance.post("/rooms/create", {
        durationMinutes,
        creatorNickname: nickname.trim(),
      });

      setRoomCredentials({
        ...res.data,
        creatorNickname: nickname.trim(),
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
          <h2 className="create-room-header">Create Room</h2>
          <p className="create-room-subtitle">Set duration (2-20 min)</p>

          <form onSubmit={handleCreateRoom} className="create-room-form">
            <div className="create-room-field">
              <label className="create-room-label">Your nickname</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Enter your nickname"
                className="join-room-input"
                maxLength="20"
              />
            </div>

            <div className="create-room-field">
              <label className="create-room-label">Duration: {durationMinutes} min</label>
              <input
                type="range"
                min="2"
                max="20"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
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
          <h2 className="create-room-success-title">✓ Room Ready!</h2>

          <div className="credentials-box">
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

            <div className="credential-row">
              <span className="credential-label">DURATION</span>
              <div className="credential-display">
                <span className="credential-value">{roomCredentials.durationMinutes} minutes</span>
              </div>
            </div>
          </div>

          <div className="notice-box">
            <p>✓ Share ID & password to invite others</p>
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
