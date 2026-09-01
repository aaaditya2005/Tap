import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore.js";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to load users");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser } = get();
    if (!selectedUser) return;

    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      set({ messages: [...get().messages, res.data] });
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to send message");
    }
  },

  subscribeToMessages: () => {
    const { selectedUser } = get();
    if (!selectedUser) return;

    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      const isSenderSelected = newMessage.senderId === selectedUser._id;
      if (!isSenderSelected) return;

      set({ messages: [...get().messages, newMessage] });
    };

    socket.on("newMessage", handleNewMessage);
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("newMessage");
  },

  setSelectedUser: (user) => set({ selectedUser: user }),

  addNewUser: (newUser) => {
    set({ users: [...get().users, newUser] });
  },

  updateUserData: (updatedUser) => {
    const { users } = get();
    set({
      users: users.map((user) => (user._id === updatedUser._id ? { ...user, ...updatedUser } : user)),
    });
    const selectedUser = get().selectedUser;
    if (selectedUser?._id === updatedUser._id) {
      set({ selectedUser: { ...selectedUser, ...updatedUser } });
    }
  },
}));
