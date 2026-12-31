"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { apiRequest } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Get the currently authenticated user
    async function refreshUser() {
        try {
            const data = await apiRequest("/user/current-user");
            setUser(data);
            return data;
        } catch (error) {
            setUser(null);
            return null;
        }
    }

    // Check authentication when the application loads
    useEffect(() => {
        async function checkAuth() {
            await refreshUser();
            setLoading(false);
        }

        checkAuth();
    }, []);

    // Login
    async function login(email, password) {
        await apiRequest("/user/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });

        return await refreshUser();
    }

    // Register
    async function register(email, password) {
        return await apiRequest("/user/register", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
    }

    // Logout
    async function logout() {
        try {
            await apiRequest("/user/logout", {
                method: "POST",
            });
        } finally {
            setUser(null);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
