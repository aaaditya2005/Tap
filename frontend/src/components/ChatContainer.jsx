import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();
  const { authUser, socket } = useAuthStore();
  const messageEndRef = useRef(null);

  useEffect(() => {
    if (!selectedUser?._id) return;

    getMessages(selectedUser._id);
    subscribeToMessages();

    return () => unsubscribeFromMessages();
  }, [selectedUser?._id, socket, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (isMessagesLoading) {
    return (
      <div className="chat-panel">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="chat-panel">
      <ChatHeader />

      <div className="messages-area">
        {messages.map((message) => {
          const isOwnMessage = message.senderId === authUser._id;

          return (
            <div
              key={message._id}
              className={`message-row ${isOwnMessage ? "self" : ""}`}
              ref={messageEndRef}
            >
              {!isOwnMessage && (
                <div className="user-avatar">
                  <img
                    src={selectedUser.profilePic || "/avatar.png"}
                    alt="profile"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="message-bubble">
                {message.image && (
                  <img
                    src={message.image}
                    alt="Attachment"
                    className="message-image"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                  />
                )}
                {message.text && <div>{message.text}</div>}
                <div className="message-meta">{formatMessageTime(message.createdAt)}</div>
              </div>
            </div>
          );
        })}
      </div>

      <MessageInput />
    </div>
  );
};
export default ChatContainer;
