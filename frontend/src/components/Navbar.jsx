import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { LogOut, User } from "lucide-react";
import toast from "react-hot-toast";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();
  const location = useLocation();
  const isRoomChat = location.pathname.startsWith("/room/chat/");
  const [hasRoomSession, setHasRoomSession] = useState(false);
  const [isRoomOwner, setIsRoomOwner] = useState(false);

  useEffect(() => {
    const updateRoomOwnerStatus = () => {
      const session = JSON.parse(localStorage.getItem("tap-room-session") || "null");
      setHasRoomSession(Boolean(session?.roomId && session?.nickname));
      setIsRoomOwner(Boolean(session?.isOwner));
    };

    updateRoomOwnerStatus();
    window.addEventListener("room-session-updated", updateRoomOwnerStatus);
    return () => window.removeEventListener("room-session-updated", updateRoomOwnerStatus);
  }, [location.pathname]);

  const keepRoomSession = isRoomChat || hasRoomSession;

  const handleLogout = () => {
    if (isRoomChat && isRoomOwner) {
      toast.error("Room owner cannot logout while in the room");
      return;
    }

    localStorage.removeItem("tap-room-session");
    logout();
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        {keepRoomSession ? (
          <div className="brand" aria-label="Tap">
            <div className="brand-mark">
              <img src="/tap-logo.svg" alt="Tap Logo" />
            </div>
            <span className="brand-text">Tap</span>
          </div>
        ) : (
          <Link to="/" className="brand">
            <div className="brand-mark">
              <img src="/tap-logo.svg" alt="Tap Logo" />
            </div>
            <span className="brand-text">Tap</span>
          </Link>
        )}

        <div className="nav-actions">
          {authUser && (
            <>
              <Link to="/profile" className="nav-button">
                <User size={16} />
                <span>Profile</span>
              </Link>

              <button
                className="nav-button"
                onClick={handleLogout}
                type="button"
                disabled={isRoomChat && isRoomOwner}
                title={isRoomChat && isRoomOwner ? "Room owner cannot logout while in the room" : "Logout"}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
export default Navbar;
