import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import "./JoinRoomPage.css";

const JoinRoomPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    roomId: "",
    password: "",
    nickname: "",
  });
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    const prefilledRoomId = location.state?.prefilledRoomId;
    if (prefilledRoomId) {
      setFormData((prev) => ({ ...prev, roomId: prefilledRoomId }));
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();

    if (!formData.roomId || !formData.password || !formData.nickname) {
      toast.error("All fields required");
      return;
    }

    if (formData.nickname.trim().length < 1 || formData.nickname.trim().length > 20) {
      toast.error("Nickname 1-20 chars");
      return;
    }

    setIsJoining(true);

    try {
      await axiosInstance.post("/rooms/join", {
        roomId: formData.roomId.toUpperCase(),
        password: formData.password.toUpperCase(),
        nickname: formData.nickname.trim(),
      });

      navigate(`/room/chat/${formData.roomId.toUpperCase()}`, {
        state: { nickname: formData.nickname.trim() },
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to join");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="join-room-page">
      <button type="button" onClick={() => navigate("/room")} className="join-room-back-button">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="join-room-panel">
        <h2 className="join-room-title">Join Room</h2>
        <p className="join-room-subtitle">Enter room credentials</p>

        <form onSubmit={handleJoinRoom}>
          <div className="join-room-form-field">
            <label className="join-room-label">Room ID</label>
            <input
              type="text"
              name="roomId"
              value={formData.roomId}
              onChange={handleChange}
              placeholder="e.g., A7X2M9"
              className="join-room-input"
            />
          </div>

          <div className="join-room-form-field">
            <label className="join-room-label">Password</label>
            <input
              type="text"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="e.g., ABC12DEF"
              className="join-room-input"
            />
          </div>

          <div className="join-room-form-field">
            <label className="join-room-label">Nickname</label>
            <input
              type="text"
              name="nickname"
              value={formData.nickname}
              onChange={handleChange}
              placeholder="Choose unique nickname"
              maxLength="20"
              className="join-room-input"
            />
            <small className="join-room-help">Must be unique (1-20 chars)</small>
          </div>

          <button type="submit" disabled={isJoining} className="primary-action-button">
            {isJoining ? "Joining..." : "Join Room"}
          </button>
        </form>

        <div className="join-room-note">💡 Get credentials from room creator</div>
      </div>
    </div>
  );
};

export default JoinRoomPage;
