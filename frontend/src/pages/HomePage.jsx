import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useChatStore } from "../store/useChatStore";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { userId } = useParams();
  const { users, selectedUser, setSelectedUser } = useChatStore();

  useEffect(() => {
    if (!userId) {
      setSelectedUser(null);
      return;
    }

    const matchedUser = users.find((user) => user._id === userId);
    setSelectedUser(matchedUser || null);
  }, [userId, users, setSelectedUser]);

  return (
    <div className="home-page">
      <div className="chat-window">
        <div className="chat-layout">
          <Sidebar />
          {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
        </div>
      </div>
    </div>
  );
};
export default HomePage;
