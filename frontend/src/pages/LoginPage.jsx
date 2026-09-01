import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, MessageCircle } from "lucide-react";

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-card">
          <div className="form-header">
            <div className="logo-wrap">
              <div className="logo-box">
                <img src="/tap-logo.svg" alt="Tap Logo" />
              </div>
            </div>
            <h1>Welcome back</h1>
            <p>Sign in to your Tap account</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label className="field-label">Email</label>
              <div className="input-wrap">
                <Mail className="input-icon" size={16} />
                <input
                  type="email"
                  className="text-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="field-label">Password</label>
              <div className="input-wrap">
                <Lock className="input-icon" size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  className="text-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="primary-button" disabled={isLoggingIn}>
              {isLoggingIn ? (
                <>
                  <Loader2 className="loading-spinner" style={{ width: 18, height: 18 }} />
                  Loading...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="auth-helper">
            Don&apos;t have an account? <Link to="/signup" className="auth-link">Create account</Link>
          </div>
        </div>
      </div>

      <div className="auth-image-side">
        <div className="quick-chat-container">
          <button
            onClick={() => navigate("/room")}
            className="quick-chat-auth-button-large"
            type="button"
          >
            <MessageCircle size={32} />
            <span>Create Chatroom</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
