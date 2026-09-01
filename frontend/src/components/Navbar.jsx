import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { LogOut, User } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <img src="/tap-logo.svg" alt="Tap Logo" />
          </div>
          <span className="brand-text">Tap</span>
        </Link>

        <div className="nav-actions">
          {authUser && (
            <>
              <Link to="/profile" className="nav-button">
                <User size={16} />
                <span>Profile</span>
              </Link>

              <button className="nav-button" onClick={logout} type="button">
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
