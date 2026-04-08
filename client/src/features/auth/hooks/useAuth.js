// src/features/auth/hooks/useAuth.js
import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout as logoutApi, getMe, googleLogin } from "../services/auth.api";

export const useAuth = () => {
    const context = useContext(AuthContext);
    const { user, setUser, loading, setLoading, error, setError, clearError } = context;

    const handleLogin = async ({ email, password }) => {
        setLoading(true);
        setError(null);
        try {
            const data = await login({ email, password });
            setUser(data.user);
            return { success: true };
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Login failed. Please try again.";
            setError(errorMsg);
            return { success: false, message: errorMsg };
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true);
        setError(null);
        try {
            const data = await register({ username, email, password });
            setUser(data.user);
            return { success: true };
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Registration failed.";
            setError(errorMsg);
            return { success: false, message: errorMsg };
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async (token) => {
        setLoading(true);
        setError(null);
        try {
            const data = await googleLogin(token);
            setUser(data.user);
            return { success: true };
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Google login failed.";
            setError(errorMsg);
            return { success: false, message: errorMsg };
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logoutApi();
            setUser(null);
        } catch (err) {
            console.log(err);
        }
    };

    return {
        user,
        loading,
        error,
        clearError,
        handleLogin,
        handleRegister,
        handleGoogleLogin,
        handleLogout
    };
};