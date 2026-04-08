import { createBrowserRouter, Navigate } from "react-router-dom";

import Landing from "./features/auth/pages/Landing.jsx";
import Login from "./features/auth/pages/Login.jsx";
import Register from "./features/auth/pages/Register.jsx";
import ForgotPassword from "./features/auth/pages/ForgotPassword.jsx";
import VerifyCode from "./features/auth/pages/VerifyCode.jsx";
import ResetPassword from "./features/auth/pages/ResetPassword.jsx";
import Protected from "./features/auth/components/Protected.jsx";
import Home from "./features/auth/interview/pages/Home.jsx";
import Interview from "./features/auth/interview/pages/Interview.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Landing />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/verify-code",
    element: <VerifyCode />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  {
    path: "/dashboard",
    element: (
      <Protected>
        <Home />
      </Protected>
    ),
  },
  {
    path: "/interview/:interviewId",
    element: (
      <Protected>
        <Interview />
      </Protected>
    ),
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);