import { create } from 'zustand';
import { persist } from 'zustand/middleware'; // Optional: for localStorage persistence

interface User {
    id: string;
    email: string;
    name: string | null;
}

interface UserStore {
    user: User | null;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    fetchUser: () => Promise<void>;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
}

export const useUserStore = create<UserStore>()(
    persist(
        (set, get) => ({
            user: null,
            isLoading: false,
            isAuthenticated: false,

            setUser: (user) => {
                // Also update localStorage user when setting user
                if (typeof window !== 'undefined' && user) {
                    localStorage.setItem('user', JSON.stringify(user));
                } else if (typeof window !== 'undefined') {
                    localStorage.removeItem('user');
                }
                set({ 
                    user, 
                    isAuthenticated: !!user 
                });
            },

            fetchUser: async () => {
                set({ isLoading: true });
                try {
                    // Get token from localStorage
                    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
                    
                    if (!token) {
                        set({ 
                            user: null, 
                            isAuthenticated: false,
                            isLoading: false 
                        });
                        return;
                    }

                    const response = await fetch('/api/auth/me', {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        set({ 
                            user: data.user, 
                            isAuthenticated: true,
                            isLoading: false 
                        });
                    } else {
                        // Token invalid, clear it
                        if (typeof window !== 'undefined') {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                        }
                        set({ 
                            user: null, 
                            isAuthenticated: false,
                            isLoading: false 
                        });
                    }
                } catch (error) {
                    // Clear token on error
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                    }
                    set({ 
                        user: null, 
                        isAuthenticated: false,
                        isLoading: false 
                    });
                }
            },

            logout: async () => {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                set({ 
                    user: null, 
                    isAuthenticated: false 
                });
            },
        }),
        {
            name: 'user-storage', // localStorage key
            partialize: (state) => ({ user: state.user }), // Only persist user data
            onRehydrateStorage: () => (state) => {
                // Initialize isAuthenticated based on token and user existence
                if (state && typeof window !== 'undefined') {
                    const token = localStorage.getItem('token');
                    const hasUser = !!state.user;
                    state.isAuthenticated = !!(token && hasUser);
                }
            },
        }
    )
);