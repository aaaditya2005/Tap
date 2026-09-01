import { useNavigate } from "react-router-dom";
import { MessageCircle, LogIn } from "lucide-react";
import "./AnonymousChatLanding.css";

const AnonymousChatLanding = () => {
  const navigate = useNavigate();

  return (
    <div className="anonymous-landing-page">
      <div className="anonymous-landing-card">
        <h1 className="anonymous-landing-title">Create Chatroom</h1>

        <p className="anonymous-landing-subtitle">
          Create or join a temporary chat room (2-20 minutes)
        </p>

        <div className="anonymous-landing-actions">
          <button
            type="button"
            onClick={() => navigate("/room/create")}
            className="anonymous-landing-button primary"
          >
            <MessageCircle size={20} />
            Create Chatroom
          </button>

          <button
            type="button"
            onClick={() => navigate("/room/join")}
            className="anonymous-landing-button secondary"
          >
            <LogIn size={20} />
            Join Chatroom
          </button>
        </div>

        <div className="anonymous-landing-note">
          <p>✓ Create and share rooms instantly</p>
          <p>✓ Auto-expire after timer • All messages deleted</p>
        </div>
      </div>
    </div>
  );
};

export default AnonymousChatLanding;
