import { create } from 'zustand'

interface UIState {
    theme: 'light' | 'dark';
    sidebarCollapsed: boolean;
    isOffline: boolean;
    wsConnected: boolean;
    setTheme: (theme: 'light' | 'dark') => void;
    toggleSidebar: () => void;
    setOffline: (isOffline: boolean) => void;
    setWSConnected: (connected: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
    theme: 'dark',
    sidebarCollapsed: false,
    isOffline: false,
    wsConnected: false,

    setTheme: (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        set({ theme })
    },
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    setOffline: (isOffline) => set({ isOffline }),
    setWSConnected: (connected) => set({ wsConnected: connected }),
}))
