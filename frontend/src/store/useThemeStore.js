import { create } from "zustand";

export const useThemeStore = create((set) => ({
  theme: "tap",
  setTheme: (theme) => set({ theme: "tap" }),
}));
