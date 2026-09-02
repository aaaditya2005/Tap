import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Globe } from "lucide-react";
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
  const [roomInfo, setRoomInfo] = useState(null);
  const [isJoining, setIsJoining] = useState(false);
  const [isCheckingRoom, setIsCheckingRoom] = useState(false);

  useEffect(() => {
    const prefilledRoomId = location.state?.prefilledRoomId;
    const lockRequired = location.state?.lockRequired;
    if (prefilledRoomId) {
      setFormData((prev) => ({ ...prev, roomId: prefilledRoomId }));
      if (lockRequired) {
        setRoomInfo({ accessType: "private", hasPassword: true });
      }
    }
  }, [location.state]);

  useEffect(() => {
    if (!formData.roomId.trim()) {
      setRoomInfo(null);
      return;
    }

    const roomId = formData.roomId.trim().toUpperCase();
    if (!roomId) return;

    let isCancelled = false;
    const loadRoomInfo = async () => {
      setIsCheckingRoom(true);
      try {
        const { data } = await axiosInstance.get(`/rooms/${roomId}`);
        if (!isCancelled) {
          setRoomInfo({
            accessType: data.accessType,
            name: data.name,
            description: data.description,
            hasPassword: data.hasPassword,
            creatorName: data.creatorName,
            startAt: data.startAt,
            endAt: data.endAt,
          });
        }
      } catch {
        if (!isCancelled) {
          setRoomInfo(null);
        }
      } finally {
        if (!isCancelled) setIsCheckingRoom(false);
      }
    };

    loadRoomInfo();
    return () => {
      isCancelled = true;
    };
  }, [formData.roomId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();

    if (!formData.roomId || !formData.nickname) {
      toast.error("Room ID and nickname are required");
      return;
    }

    if (roomInfo?.accessType === "private" && !formData.password.trim()) {
      toast.error("This room is private. Enter the password to join.");
      return;
    }

    if (formData.nickname.trim().length < 1 || formData.nickname.trim().length > 20) {
      toast.error("Nickname must be 1-20 characters");
      return;
    }

    setIsJoining(true);

    try {
      await axiosInstance.post("/rooms/join", {
        roomId: formData.roomId.trim().toUpperCase(),
        password: formData.password.trim().toUpperCase(),
        nickname: formData.nickname.trim(),
      });

      localStorage.setItem("tap-room-session", JSON.stringify({
        roomId: formData.roomId.trim().toUpperCase(),
        nickname: formData.nickname.trim(),
        isOwner: false,
      }));
      window.dispatchEvent(new Event("room-session-updated"));

      navigate(`/room/chat/${formData.roomId.trim().toUpperCase()}`, {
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
        <h2 className="join-room-title">Join a room</h2>
        <p className="join-room-subtitle">Open rooms are free to join. Private rooms need a password.</p>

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

          {roomInfo && (
            <div className="room-access-box">
              <div className="room-access-header">
                <span className={`room-tag ${roomInfo.accessType === "private" ? "private" : "open"}`}>
                  {roomInfo.accessType === "private" ? <Lock size={12} /> : <Globe size={12} />}
                  {roomInfo.accessType === "private" ? "Private" : "Open to all"}
                </span>
              </div>
              <h3>{roomInfo.name}</h3>
              <p>{roomInfo.description || "No description added."}</p>
              <small>Hosted by {roomInfo.creatorName}</small>
            </div>
          )}

          {isCheckingRoom && <div className="room-checking">Checking room access...</div>}

          {roomInfo?.accessType === "private" && (
            <div className="join-room-form-field">
              <label className="join-room-label">Password</label>
              <input
                type="text"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter room password"
                className="join-room-input"
              />
            </div>
          )}

          <div className="join-room-form-field">
            <label className="join-room-label">Nickname</label>
            <input
              type="text"
              name="nickname"
              value={formData.nickname}
              onChange={handleChange}
              placeholder="Choose a display name"
              maxLength="20"
              className="join-room-input"
            />
            <small className="join-room-help">Must be unique in the room (1-20 chars)</small>
          </div>

          <button type="submit" disabled={isJoining} className="primary-action-button">
            {isJoining ? "Joining..." : "Join Room"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinRoomPage;
