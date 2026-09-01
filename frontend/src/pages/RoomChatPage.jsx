import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { X, Send, Image as ImageIcon, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { formatMessageTime } from "../lib/utils";
import { io } from "socket.io-client";

const RoomChatPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const nickname = location.state?.nickname || "";

  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const fileInputRef = useRef(null);
  const messageEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!nickname) {
      navigate("/room/join", { state: { prefilledRoomId: roomId } });
      return;
    }

    const loadRoomData = async () => {
      try {
        const res = await axiosInstance.get(`/rooms/${roomId}`);
        setMembers(res.data.members);
        setExpiresAt(new Date(res.data.expiresAt));

        const messagesRes = await axiosInstance.get(`/rooms/${roomId}/messages`);
        setMessages(messagesRes.data);
      } catch (error) {
        toast.error("Failed to load room");
        navigate("/room");
      } finally {
        setIsLoading(false);
      }
    };

    loadRoomData();
  }, [roomId, navigate, nickname]);

  // Timer for room expiration
  useEffect(() => {
    if (!expiresAt) return;

    const interval = setInterval(() => {
      const now = new Date();
      const remaining = Math.floor((expiresAt - now) / 1000);

      if (remaining <= 0) {
        toast.success("Room expired! Redirecting...");
        navigate("/room");
      } else {
        setTimeRemaining(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, navigate]);

  // Auto-scroll to latest message
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    const socket = io(import.meta.env.VITE_BACKEND_URL ? import.meta.env.VITE_BACKEND_URL.replace(/\/$/, "") : "http://localhost:5001", {
      transports: ["websocket"],
    });

    socketRef.current = socket;
    socket.emit("join-room", roomId);

    socket.on("room-message", (newMessage) => {
      setMessages((prev) => {
        if (prev.some((msg) => msg._id === newMessage._id)) return prev;
        return [...prev, newMessage];
      });
    });

    socket.on("room-members-updated", ({ members }) => {
      if (members) {
        setMembers(members);
      }
    });

    return () => {
      socket.emit("leave-room", roomId);
      socket.disconnect();
    };
  }, [roomId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;

    const payload = {
      roomId,
      nickname,
      text: text.trim() || null,
      image: imagePreview || null,
    };

    try {
      const socket = socketRef.current;
      if (socket && socket.connected) {
        socket.emit("send-room-message", payload);
      } else {
        const res = await axiosInstance.post(`/rooms/${roomId}/messages`, payload);
        setMessages((prev) => [...prev, res.data]);
      }

      setText("");
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const formatTimeRemaining = (seconds) => {
    if (seconds <= 0) return "Expired";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleLeaveRoom = async () => {
    try {
      await axiosInstance.delete(`/rooms/${roomId}/leave`, {
        data: { nickname },
      });
    } catch (error) {
      console.error("Room leave failed:", error);
    } finally {
      navigate("/room");
      toast.success("Left the room");
    }
  };

  if (isLoading) {
    return (
      <div className="chat-window">
        <div className="loading-shell">
          <p>Loading room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="room-chat-container">
      <div className="room-header">
        <div className="room-info">
          <h2>Room: {roomId}</h2>
          <p>As: {nickname}</p>
        </div>

        <div className="room-timer">
          {timeRemaining && (
            <div className={`timer ${timeRemaining < 60 ? "warning" : ""}`}>
              ⏱ {formatTimeRemaining(timeRemaining)}
            </div>
          )}
        </div>

        <button onClick={handleLeaveRoom} className="leave-button" title="Leave room">
          <LogOut size={18} />
        </button>
      </div>

      <div className="room-content">
        <aside className="members-panel">
          <h3>Members ({members.length})</h3>
          <div className="members-list">
            {members.length === 0 ? (
              <p className="empty-members">You are the only one here</p>
            ) : (
              members.map((member, idx) => (
                <div key={idx} className="member-item">
                  <div className="member-avatar">{member.nickname.charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="member-name">{member.nickname}</div>
                    <small className="member-joined">Joined recently</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        <div className="chat-panel">
          <div className="messages-area">
            {messages.length === 0 ? (
              <div className="empty-chat">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message._id}
                  className={`message-row ${message.nickname === nickname ? "self" : ""}`}
                  ref={messageEndRef}
                >
                  <div className="message-avatar">
                    {message.nickname.charAt(0).toUpperCase()}
                  </div>

                  <div className="message-content">
                    <div className="message-sender">{message.nickname}</div>
                    <div className="message-bubble">
                      {message.image && (
                        <img
                          src={message.image}
                          alt="Attachment"
                          className="message-image"
                          crossOrigin="anonymous"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      {message.text && <div>{message.text}</div>}
                      <div className="message-meta">
                        {formatMessageTime(message.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="message-input-wrap">
            {imagePreview && (
              <div className="image-preview-container">
                <div className="relative">
                  <img src={imagePreview} alt="Preview" className="message-image" />
                  <button
                    onClick={removeImage}
                    className="close-preview"
                    type="button"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSendMessage} className="message-form">
              <input
                type="text"
                className="message-input"
                placeholder="Type a message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <input
                type="file"
                accept="image/*"
                className="file-input-hidden"
                ref={fileInputRef}
                onChange={handleImageChange}
              />

              <button
                type="button"
                className="icon-button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Add image"
              >
                <ImageIcon size={18} />
              </button>

              <button
                type="submit"
                className="send-button"
                disabled={!text.trim() && !imagePreview}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        .room-chat-container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: #0f1723;
        }

        .room-header {
          background: #1a2332;
          border-bottom: 1px solid #2a3f5f;
          padding: 15px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .room-info h2 {
          margin: 0;
          font-size: 16px;
          color: #e0e0e0;
        }

        .room-info p {
          margin: 3px 0 0 0;
          font-size: 12px;
          color: #a0a0a0;
        }

        .room-timer {
          flex: 1;
          text-align: center;
        }

        .timer {
          background: #2a3f5f;
          color: #ff8c00;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 13px;
          font-weight: bold;
        }

        .timer.warning {
          background: #8b0000;
          color: #ff6347;
          animation: pulse 1s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .leave-button {
          background: #8b0000;
          border: none;
          color: #ff6347;
          padding: 8px 12px;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.2s;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .leave-button:hover {
          background: #a00000;
        }

        .room-content {
          display: flex;
          flex: 1;
          gap: 0;
          overflow: hidden;
        }

        .members-panel {
          width: 220px;
          background: #1a2332;
          border-right: 1px solid #2a3f5f;
          padding: 15px;
          overflow-y: auto;
          flex-shrink: 0;
        }

        .members-panel h3 {
          margin: 0 0 12px 0;
          font-size: 13px;
          color: #a0a0a0;
          text-transform: uppercase;
        }

        .members-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .member-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px;
          background: #0f1723;
          border-radius: 4px;
          border: 1px solid #2a3f5f;
        }

        .member-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #ff8c00;
          color: #0f1723;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 12px;
          flex-shrink: 0;
        }

        .member-name {
          font-size: 12px;
          color: #e0e0e0;
          font-weight: 500;
        }

        .member-joined {
          color: #7a8a9a;
        }

        .empty-members {
          font-size: 12px;
          color: #7a8a9a;
          text-align: center;
          padding: 15px;
        }

        .chat-panel {
          display: flex;
          flex-direction: column;
          flex: 1;
          overflow: hidden;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 15px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .empty-chat {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #7a8a9a;
          text-align: center;
        }

        .message-row {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          width: fit-content;
          max-width: 100%;
          margin-right: auto;
        }

        .message-row.self {
          margin-left: auto;
          margin-right: 0;
          flex-direction: row-reverse;
        }

        .message-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #ff8c00;
          color: #0f1723;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 11px;
          flex-shrink: 0;
        }

        .message-row.self .message-avatar {
          order: 2;
        }

        .message-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-width: min(70%, 540px);
          width: fit-content;
        }

        .message-row.self .message-content {
          align-items: flex-end;
          order: 1;
        }

        .message-sender {
          font-size: 11px;
          color: #7a8a9a;
          padding: 0 8px;
        }

        .message-row.self .message-sender {
          text-align: right;
        }

        .message-bubble {
          background: #1f2c3d;
          border: 1px solid #2d4059;
          padding: 8px 12px;
          border-radius: 10px 10px 10px 4px;
          color: #f0f4f8;
          width: fit-content;
          max-width: 100%;
          white-space: pre-wrap;
          word-break: break-word;
          display: inline-block;
          box-shadow: none;
        }

        .message-row.self .message-bubble {
          background: #ff8c00;
          color: #111827;
          border-color: #ff8c00;
          border-radius: 10px 10px 4px 10px;
        }

        .message-image {
          max-width: 100%;
          max-height: 200px;
          border-radius: 6px;
          margin-bottom: 6px;
        }

        .message-meta {
          font-size: 10px;
          color: #8fa0b1;
          margin-top: 4px;
        }

        .message-row.self .message-meta {
          color: rgba(17, 24, 39, 0.75);
        }

        .message-input-wrap {
          padding: 12px;
          background: #1a2332;
          border-top: 1px solid #2a3f5f;
        }

        .image-preview-container {
          display: flex;
          gap: 8px;
          margin-bottom: 10px;
          padding: 8px;
          background: #0f1723;
          border-radius: 4px;
        }

        .close-preview {
          position: absolute;
          top: -8px;
          right: -8px;
          background: #0f1723;
          border: none;
          color: #ff8c00;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .message-form {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .message-input {
          flex: 1;
          padding: 8px 12px;
          background: #0f1723;
          border: 1px solid #2a3f5f;
          border-radius: 4px;
          color: #e0e0e0;
          font-size: 13px;
        }

        .message-input:focus {
          outline: none;
          border-color: #ff8c00;
        }

        .icon-button,
        .send-button {
          background: none;
          border: none;
          color: #ff8c00;
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          transition: color 0.2s;
        }

        .icon-button:hover,
        .send-button:hover:not(:disabled) {
          color: #ffb347;
        }

        .send-button:disabled {
          color: #7a8a9a;
          cursor: not-allowed;
        }

        .file-input-hidden {
          display: none;
        }

        @media (max-width: 768px) {
          .members-panel {
            display: none;
          }

          .message-content {
            max-width: 80%;
          }
        }
      `}</style>
    </div>
  );
};

export default RoomChatPage;
