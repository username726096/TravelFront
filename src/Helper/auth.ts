
import { redirect } from "react-router-dom";

export const isAuthenticated = (): boolean => {
  return Boolean(localStorage.getItem("authToken"));
};

// Redirect if the user is authenticated
export const redirectIfUser = async () => {
  return isAuthenticated() ? redirect("/") : null;
};

export const loginUser = async (token: string) => {
  localStorage.setItem("authToken", token);
};


export const getAuthToken = (): string | null => {
  return localStorage.getItem("authToken");
};
export const getAuthToken2 = (): string | null => {
  return localStorage.getItem("authToken2");
};

export const  removeAuthToken = async(_message : string  = "ram") => {
  
  localStorage.removeItem("authToken");
  localStorage.removeItem("authToken2");

  localStorage.removeItem("refreshToken");

  localStorage.removeItem("refreshToken2");

  sessionStorage.setItem('sessionExpired', 'true');
  setTimeout(() => {
  
    window.location.href = "/";

}, 100);



};