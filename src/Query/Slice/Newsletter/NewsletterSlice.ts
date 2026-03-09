import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

const urlOfNewsLetter = `NewsLetter`;

const NewsLetterSlice = createApi({
  reducerPath: "NewsLetterApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["NewsLetter"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    subscribe: builder.mutation<ApiResponse<boolean>, FormData>({
      query: (formData) => ({
        url: `/${urlOfNewsLetter}/Suscribe`,
        method: "POST",
        data: formData,
      }),
    }),
  }),
});

export const { useSubscribeMutation } = NewsLetterSlice;

export default NewsLetterSlice;