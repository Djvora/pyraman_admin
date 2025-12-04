import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from "axios";
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);


// --------------------------
// Response Interceptor
// --------------------------
api.interceptors.response.use(
  (response) => response, // pass successful responses
  async (error: AxiosError & { config?: any }) => {
    const originalRequest = error.config;

    if (error.response) {
      const status = error.response.status;

      // ----------------------
      // Unauthorized (401)
      // ----------------------
   

      // ----------------------
      // Server errors (500+)
      // ----------------------
      if (status >= 500) {
        console.error("Server error:", error.response.data);
      }

      // Pass custom error message
      return Promise.reject(
        new Error(JSON.stringify(error.response?.data) || "API Error")
      );
    }

    // Network or unknown error
    return Promise.reject(new Error(error.message.toString() || "Unknown API Error"));
  }
);
