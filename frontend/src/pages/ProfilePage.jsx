import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Mail, User } from "lucide-react";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <h1>Profile</h1>
          <p>Your profile information</p>
        </div>

        <div className="profile-body">
          <div className="avatar-section">
            <div className="profile-avatar-wrap">
              <img
                src={selectedImg || authUser.profilePic || "/avatar.png"}
                alt="Profile"
                className="profile-avatar"
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
              />
              <label htmlFor="avatar-upload" className="upload-button">
                <Camera size={16} />
                <input
                  type="file"
                  id="avatar-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUpdatingProfile}
                />
              </label>
            </div>
            <p style={{ margin: 0, color: "#9aa8b8" }}>
              {isUpdatingProfile ? "Uploading..." : "Click the camera icon to update your photo"}
            </p>
          </div>

          <div className="profile-meta">
            <div className="meta-row">
              <div className="meta-label">
                <User size={14} />
                Full Name
              </div>
              <div className="meta-value">{authUser?.fullName}</div>
            </div>

            <div className="meta-row">
              <div className="meta-label">
                <Mail size={14} />
                Email Address
              </div>
              <div className="meta-value">{authUser?.email}</div>
            </div>
          </div>

          <div className="account-box">
            <h2>Account Information</h2>
            <div className="account-list">
              <div className="account-item">
                <span>Member Since</span>
                <span>{authUser.createdAt?.split("T")[0]}</span>
              </div>
              <div className="account-item">
                <span>Account Status</span>
                <span className="status-active">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
