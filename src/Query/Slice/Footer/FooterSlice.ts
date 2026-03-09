import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddFooterDTO {
  text: string;
  Image?: File;
}

export interface UpdateFooterDTO {
  id: number;
  text: string;
  Image?: File | null;
  KeepImage: boolean;
}

export interface ResponseFooterDTO {
  id: number;
  text: string;
  image: string;
}

const urlOfFooter = `Footer`;

const FooterSlice = createApi({
  reducerPath: "FooterApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Footer"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllFooters: builder.query<ResponseFooterDTO[], void>({
      query: () => ({
        url: `/${urlOfFooter}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseFooterDTO[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllFooters):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllFooters):",
              response
            );
          }
          return [];
        }
        return response.data;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "Footer" as const,
                id,
              })),
              { type: "Footer" as const, id: "LIST" },
            ]
          : [{ type: "Footer" as const, id: "LIST" }],
    }),

    getFooterText: builder.query<string, void>({
      query: () => ({
        url: `/${urlOfFooter}/get-text`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<string>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetFooterText):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetFooterText):",
              response
            );
          }
          return "";
        }
        return response.data;
      },
      providesTags: [{ type: "Footer", id: "TEXT" }],
    }),

    addFooter: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfFooter}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: [{ type: "Footer", id: "LIST" }],
    }),

    updateFooter: builder.mutation<ApiResponse<ResponseFooterDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfFooter}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Footer"],
    }),

    updateFooterText: builder.mutation<ApiResponse<boolean>, FormData>({
      query: (formData) => ({
        url: `/${urlOfFooter}/update-text`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: [{ type: "Footer", id: "TEXT" }],
    }),

    removeFooter: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfFooter}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Footer", id },
      ],
    }),
  }),
});

export const {
  useGetAllFootersQuery,
  useLazyGetAllFootersQuery,
  useGetFooterTextQuery,
  useLazyGetFooterTextQuery,
  useAddFooterMutation,
  useUpdateFooterMutation,
  useUpdateFooterTextMutation,
  useRemoveFooterMutation,
} = FooterSlice;

export default FooterSlice;