import axios from "axios";

export const API_BASE_URL = "https://route-posts.routemisr.com";

/**
 * Shared Axios client for the Route Posts API.
 * Automatically injects the current Bearer token from localStorage.
 */
export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("userToken");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
