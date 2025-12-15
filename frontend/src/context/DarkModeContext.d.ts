import * as React from "react";

export interface DarkModeContextType {
  isDark: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (value: boolean) => void;
}

export interface DarkModeProviderProps {
  children: React.ReactNode;
}

export declare const DarkModeContext: React.Context<DarkModeContextType | undefined>;
export declare const useDarkMode: () => DarkModeContextType;
export declare const DarkModeProvider: React.FC<DarkModeProviderProps>;
