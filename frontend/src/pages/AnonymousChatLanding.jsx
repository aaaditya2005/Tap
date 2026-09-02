import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, LogIn, Lock, Globe, Clock3, Users } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import "./AnonymousChatLanding.css";

const AnonymousChatLanding = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await axiosInstance.get("/rooms");
        setRooms(data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load rooms");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const formatRoomTime = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="anonymous-landing-page">
      <div className="anonymous-landing-card">
        <div className="landing-header-row">
          <div>
            <p className="eyebrow">Live chat rooms</p>
            <h1 className="anonymous-landing-title">Community Rooms</h1>
          </div>

          <div className="landing-actions">
            <button
              type="button"
              onClick={() => navigate("/room/join")}
              className="anonymous-landing-button secondary"
            >
              <LogIn size={18} />
              Join Room
            </button>
            <button
              type="button"
              onClick={() => navigate("/room/create")}
              className="anonymous-landing-button primary"
            >
              <MessageCircle size={18} />
              Create Room
            </button>
          </div>
        </div>

        <p className="anonymous-landing-subtitle">
          Open discussions for logged-in users. Join a room instantly, or create your own with optional password protection.
        </p>

        <div className="room-list-panel">
          {isLoading ? (
            <div className="room-list-empty">Loading live rooms...</div>
          ) : rooms.length === 0 ? (
            <div className="room-list-empty">
              No live rooms yet. Be the first to create one.
            </div>
          ) : (
            rooms.map((room) => (
              <div key={room.roomId} className="room-card">
                <div className="room-card-top-row">
                  <div>
                    <h3>{room.name}</h3>
                    <p className="room-card-host">Hosted by {room.creatorName}</p>
                  </div>
                  <span className={`room-tag ${room.accessType === "private" ? "private" : "open"}`}>
                    {room.accessType === "private" ? <Lock size={12} /> : <Globe size={12} />}
                    {room.accessType === "private" ? "Private" : "Open to all"}
                  </span>
                </div>

                <p className="room-card-description">{room.description || "No description added yet."}</p>

                <div className="room-card-meta">
                  <span><Users size={14} /> {room.currentMembers || room.membersCount}/{room.maxMembers || 10}</span>
                  <span><Clock3 size={14} /> {room.durationMinutes} min</span>
                </div>

                <div className="room-card-timeline">
                  <span>Start: {formatRoomTime(room.startAt)}</span>
                  <span>Ends: {formatRoomTime(room.endAt)}</span>
                </div>

                <button
                  type="button"
                  className="join-room-card-button"
                  disabled={room.isFull}
                  onClick={() => navigate("/room/join", { state: { prefilledRoomId: room.roomId, lockRequired: room.accessType === "private" } })}
                >
                  <LogIn size={16} />
                  {room.isFull ? "Room full" : room.accessType === "private" ? "Join with password" : "Join room"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AnonymousChatLanding;
