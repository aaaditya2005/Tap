import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Eye, EyeOff, Loader2, Lock, Mail, User, MessageCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

const SignUpPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const { signup, isSigningUp } = useAuthStore();

  const validateForm = () => {
    if (!formData.fullName.trim()) return toast.error("Full name is required");
    if (!formData.email.trim()) return toast.error("Email is required");
    if (!/\S+@\S+\.\S+/.test(formData.email)) return toast.error("Invalid email format");
    if (!formData.password) return toast.error("Password is required");
    if (formData.password.length < 6) return toast.error("Password must be at least 6 characters");

    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const success = validateForm();

    if (success === true) signup(formData);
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
            <h1>Create account</h1>
            <p>Get started with your free Tap account</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label className="field-label">Full Name</label>
              <div className="input-wrap">
                <User className="input-icon" size={16} />
                <input
                  type="text"
                  className="text-input"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
            </div>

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

            <button type="submit" className="primary-button" disabled={isSigningUp}>
              {isSigningUp ? (
                <>
                  <Loader2 className="loading-spinner" style={{ width: 18, height: 18 }} />
                  Loading...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <div className="auth-helper">
            Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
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
export default SignUpPage;
