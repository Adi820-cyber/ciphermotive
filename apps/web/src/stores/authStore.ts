import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
    id?: string;
    email: string;
    full_name?: string;
    role?: string;
    org_id?: string;
}

interface AuthState {
    isAuthenticated: boolean;
    accessToken: string | null;
    refreshToken: string | null;
    user: User | null;
    login: (accessToken: string, refreshToken: string, userData: User) => void;
    setTokens: (accessToken: string, refreshToken: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            user: null,

            login: (accessToken, refreshToken, userData) => {
                set({ 
                    isAuthenticated: true, 
                    accessToken, 
                    refreshToken, 
                    user: userData 
                })
            },

            setTokens: (accessToken, refreshToken) =>
                set({ accessToken, refreshToken }),

            logout: () => {
                set({ 
                    isAuthenticated: false, 
                    accessToken: null, 
                    refreshToken: null, 
                    user: null 
                })
            },
        }),
        {
            name: 'cyphermotive-auth',
        }
    )
)
