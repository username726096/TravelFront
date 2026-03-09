import axios from "axios";
import {
  getAuthToken,
} from "../../Helper/auth";
import BASE_URL from "./baseURL";

const instance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

instance.interceptors.request.use(
  (config) => {
    // Add IP headers
    const publicIp = localStorage.getItem("publicIp") || "unknown";
    const privateIp = localStorage.getItem("privateIp") || "unknown";

    config.headers["Public-IP"] = publicIp; 

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    if (
      privateIp !== "unknown" &&
      (privateIp.startsWith("10.") ||
        privateIp.startsWith("192.168.") ||
        (privateIp.startsWith("172.") &&
          Number(privateIp.split(".")[1]) >= 16 &&
          Number(privateIp.split(".")[1]) <= 31))
    ) {
      config.headers["Private-IP"] = privateIp;
    }

   
    const accessToken = getAuthToken();
    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }

    config.headers["Access-Control-Allow-Origin"] = "*";

    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    return Promise.reject(error);
  }
);

export default instance;