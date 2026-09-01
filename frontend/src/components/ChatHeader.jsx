import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const navigate = useNavigate();
  const { selectedUser, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();

  return (
    <div className="chat-header">
      <div className="chat-user">
        <div className="user-avatar">
          <img
            src={selectedUser.profilePic || "/avatar.png"}
            alt={selectedUser.fullName}
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="chat-user-meta">
          <strong>{selectedUser.fullName}</strong>
          <span>{onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}</span>
        </div>
      </div>

      <button
        className="chat-close-button"
        onClick={() => {
          setSelectedUser(null);
          navigate("/");
        }}
        type="button"
      >
        <X size={16} />
      </button>
    </div>
  );
};
export default ChatHeader;
