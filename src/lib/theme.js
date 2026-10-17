import { createContext, useContext } from "react";

export const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error("useTheme harus dipakai di dalam ThemeProvider");
  }
  return context;
};
