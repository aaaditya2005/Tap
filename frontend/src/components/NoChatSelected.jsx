import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";

const NoChatSelected = () => {
  const navigate = useNavigate();

  return (
    <div className="no-chat">
      <div className="no-chat-inner">
        <div className="no-chat-icon">
          <img src="/tap-logo.svg" alt="Tap Logo" style={{ width: 28, height: 28 }} />
        </div>
        <h2>Welcome to Tap!</h2>
        <p>Select a conversation from the sidebar or open a live room to start chatting.</p>

        <div className="quick-chat-section">
          <div className="divider">or</div>
          <button
            onClick={() => navigate("/room")}
            className="quick-chat-button"
            title="Open chat rooms"
          >
            <MessageCircle size={20} />
            <span>ChatRoom</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoChatSelected;

