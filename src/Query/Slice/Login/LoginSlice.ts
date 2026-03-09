import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface LoginModal {
  Email: string;
  Password: string;
}

export interface LoginResponse {
  acessToken: string;
  refreshToken: string;
}

const urlOfAuth = `Authorization`;

const AuthSlice = createApi({
  reducerPath: "AuthApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Auth"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<LoginResponse>, LoginModal>({
      query: (data) => ({
        url: `/${urlOfAuth}/login`,
        method: "POST",
        data: (() => {
          const formData = new FormData();
          formData.append("Email", data.Email);
          formData.append("Password", data.Password);
          return formData;
        })(),
      }),
    }),
  }),
});

export const { useLoginMutation } = AuthSlice;

export default AuthSlice;