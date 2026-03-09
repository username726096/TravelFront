import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddLifeStyle {
  text: string;
  subtext: string;
  Image: File;
}

export interface UpdateLifeStyle {
  id: number;
  text: string;
  subtext: string;
  Image?: File | null;
}

export interface LifeStyleResponse {
  id: number;
  text: string;
  subtext: string;
  image: string;
}

const urlOfLifeStyle = `LifeStyle`;

const LifeStyleSlice = createApi({
  reducerPath: "LifeStyleApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["LifeStyle"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllLifeStyles: builder.query<LifeStyleResponse[], void>({
      query: () => ({
        url: `/${urlOfLifeStyle}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<LifeStyleResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllLifeStyles):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllLifeStyles):",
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
                type: "LifeStyle" as const,
                id,
              })),
              "LifeStyle",
            ]
          : ["LifeStyle"],
    }),

    addLifeStyle: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfLifeStyle}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["LifeStyle"],
    }),

    updateLifeStyle: builder.mutation<ApiResponse<LifeStyleResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfLifeStyle}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["LifeStyle"],
    }),

    removeLifeStyle: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfLifeStyle}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["LifeStyle"],
    }),
  }),
});

export const {
  useGetAllLifeStylesQuery,
  useAddLifeStyleMutation,
  useUpdateLifeStyleMutation,
  useRemoveLifeStyleMutation,
  useLazyGetAllLifeStylesQuery,
} = LifeStyleSlice;

export default LifeStyleSlice;