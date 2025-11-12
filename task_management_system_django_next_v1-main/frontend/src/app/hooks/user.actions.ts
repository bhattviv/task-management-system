import axiosService from "@/app/fetcher";
import { storeToken, getToken, removeTokens } from "@/app/auth/utils";
import { useRouter } from "next/navigation";

function useUserActions() {
  const router = useRouter();
  const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

  // Login
  const login = async (email: string, password: string) => {
    try {
      const response = await axiosService.post(`${baseURL}/auth/jwt/create/`, {
        email,
        password,
      });
      const { access, refresh } = response.data;

      storeToken(access, "access");
      storeToken(refresh, "refresh");

      const userResponse = await axiosService.get(`${baseURL}/auth/users/me/`, {
        headers: { Authorization: `Bearer ${access}` },
      });

      sessionStorage.setItem("user", JSON.stringify(userResponse.data));
      router.push("/dashboard");
      setTimeout(() => window.location.reload(), 100);
      return userResponse.data;
    } catch (error: any) {
      console.error("Login error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      removeTokens();
      sessionStorage.removeItem("user");
      router.push("/login");
      setTimeout(() => window.location.reload(), 100);
    } catch (error: any) {
      console.error("Logout error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  // Register
  const register = async (
    email: string,
    username: string,
    password: string,
    re_password: string,
    first_name: string,
    last_name: string
  ) => {
    try {
      const response = await axiosService.post(`${baseURL}/auth/users/`, {
        email,
        username,
        password,
        re_password,
        first_name,
        last_name,
      });
      console.log("Registration success:", response.data);
      router.push("/login");
      return response.data;
    } catch (error: any) {
      console.error("Registration error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  // Edit profile
  const edit = async (data: any, userId: string) => {
    try {
      const response = await axiosService.patch(`${baseURL}/user/${userId}/`, data, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          "Content-Type": "multipart/form-data",
        },
      });
      sessionStorage.setItem("user", JSON.stringify(response.data));
      return response.data;
    } catch (error: any) {
      console.error("Edit error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      const response = await axiosService.post(`${baseURL}/auth/users/reset_password/`, {
        email,
      });
      return response.data;
    } catch (error: any) {
      console.error("Reset password error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  // Confirm reset password
  const resetPasswordConfirm = async (
    uid: string,
    token: string,
    password: string,
    re_password: string
  ) => {
    try {
      const response = await axiosService.post(
        `${baseURL}/auth/users/reset_password_confirm/`,
        { uid, token, new_password: password, re_new_password: re_password }
      );
      return response.data;
    } catch (error: any) {
      console.error("Reset password confirm error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  // Activate user
  const activateUserAccount = async (uid: string, token: string) => {
    try {
      const response = await axiosService.post(`${baseURL}/auth/users/activation/`, {
        uid,
        token,
      });
      return response.data;
    } catch (error: any) {
      console.error("Activation error:", error.response?.data || error.message);
      throw error.response?.data || error;
    }
  };

  return {
    login,
    logout,
    register,
    edit,
    resetPassword,
    resetPasswordConfirm,
    activateUserAccount,
  };
}

function getAccessToken() {
  return getToken("access");
}

function getRefreshToken() {
  return getToken("refresh");
}

export { useUserActions, getAccessToken, getRefreshToken };
