
import React, {
  createContext,
  useContext,
  useState
} from "react";

import axios from "axios";

const AuthContext = createContext(null);

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export const AuthContextProvider = ({ children }) => {

  // Restore user data
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("userData")) || null;
    } catch {
      return null;
    }
  });

  // Restore JWT token
  const [token, setToken] = useState(
    () => localStorage.getItem("userToken") || null
  );

  const [loading, setLoading] = useState(false);

  const isAdmin = () =>
    String(user?.role || "").toUpperCase() === "ADMIN";

  const homePathFor = (role) =>
    String(role || "").toUpperCase() === "ADMIN" ? "/admin" : "/";

  // REGISTER ADMIN
  const register = async (userName, userEmail, userPassword) => {
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/register`,
        {
          userName,
          userEmail,
          userPassword
        }
      );

      if (response.status === 201) {
        return {
          success: true,
          message:
            typeof response.data === "string"
              ? response.data
              : response.data?.message || "Registration successful!"
        };
      }

      return {
        success: false,
        message: "Registration failed."
      };

    } catch (error) {
      return {
        success: false,
        message:
          typeof error.response?.data === "string"
            ? error.response.data
            : error.response?.data?.message ||
              "Unable to register. Please try again."
      };

    } finally {
      setLoading(false);
    }
  };

  // REGISTER ADMIN
  const registerAdmin = async (
    userName,
    userEmail,
    userPassword,
    adminKey
  ) => {
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/register-admin`,
        { userName, userEmail, userPassword, adminKey }
      );

      if (response.status === 201) {
        return {
          success: true,
          message:
            typeof response.data === "string"
              ? response.data
              : response.data?.message || "Admin account created successfully!"
        };
      }

      return { success: false, message: "Admin registration failed." };
    } catch (error) {
      return {
        success: false,
        message:
          typeof error.response?.data === "string"
            ? error.response.data
            : error.response?.data?.message ||
              "Unable to create admin account. Please try again."
      };
    } finally {
      setLoading(false);
    }
  };

  // LOGIN USER
  const login = async (userEmail, userPassword) => {
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        {
          userEmail,
          userPassword
        }
      );

      if (
        response.status === 200 &&
        response.data?.success === true
      ) {

        const {
          verificationToken,
          userEmail: authenticatedEmail,
          role,
          message
        } = response.data;

        if (!verificationToken) {
          return {
            success: false,
            message: "Authentication token not received."
          };
        }

        // Current backend does not return userId/userName.
        const userData = {
          userEmail: authenticatedEmail,
          role: role
        };

        // Update React states
        setToken(verificationToken);
        setUser(userData);

        // Persist authentication
        localStorage.setItem(
          "userToken",
          verificationToken
        );

        localStorage.setItem(
          "userData",
          JSON.stringify(userData)
        );

        return {
          success: true,
          message: message || "Login successful!",
          user: userData
        };
      }

      return {
        success: false,
        message: response.data?.message || "Login failed."
      };

    } catch (error) {
      return {
        success: false,
        message:
          typeof error.response?.data === "string"
            ? error.response.data
            : error.response?.data?.message ||
              "Invalid email or password."
      };

    } finally {
      setLoading(false);
    }
  };

  // LOGOUT USER
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
  };

  // CHECK AUTHENTICATION
  const isAuthenticated = () => {
    return Boolean(token && user && user.userEmail);
  };

  const contextValue = {
    API_BASE_URL,
    user,
    setUser,
    token,
    loading,
    register,
    registerAdmin,
    login,
    logout,
    isAuthenticated,
    isAdmin,
    homePathFor
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// CUSTOM AUTHENTICATION HOOK
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthContextProvider"
    );
  }

  return context;
};
