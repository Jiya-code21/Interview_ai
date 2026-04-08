// src/features/auth/auth.context.jsx
import { createContext, useState, useEffect } from "react";
import { getMe } from "../auth/services/auth.api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Check login status on app start
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const data = await getMe();
                setUser(data.user || data);
            } catch (err) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, []);

    const clearError = () => setError(null);

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            loading,
            setLoading,
            error,
            setError,
            clearError
        }}>
            {children}
        </AuthContext.Provider>
    );
};