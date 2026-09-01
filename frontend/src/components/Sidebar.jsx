import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Users } from "lucide-react";

const Sidebar = () => {
  const navigate = useNavigate();
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const onlineCount = users.filter((user) => onlineUsers.includes(user._id)).length;
  const filteredUsers = showOnlineOnly
    ? users.filter((user) => onlineUsers.includes(user._id))
    : users;

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">
          <Users size={18} />
          <span>Contacts</span>
        </div>

        <div className="filter-row">
          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={showOnlineOnly}
              onChange={(e) => setShowOnlineOnly(e.target.checked)}
            />
            <span>Online only</span>
          </label>
          <span>({onlineCount})</span>
        </div>
      </div>

      <div className="user-list">
        {filteredUsers.map((user) => (
          <button
            key={user._id}
            onClick={() => {
              setSelectedUser(user);
              navigate(`/chat/${user._id}`);
            }}
            className={`user-row ${selectedUser?._id === user._id ? "active" : ""}`}
            type="button"
          >
            <div className="user-avatar">
              <img
                src={user.profilePic || "/avatar.png"}
                alt={user.fullName}
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
              />
              {onlineUsers.includes(user._id) && <span className="presence-dot" />}
            </div>

            <div className="user-meta">
              <div className="user-name">{user.fullName}</div>
              <div className="user-status">
                {onlineUsers.includes(user._id) ? "Online" : "Offline"}
              </div>
            </div>
          </button>
        ))}

        {filteredUsers.length === 0 && (
          <div className="empty-state">No users found</div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
