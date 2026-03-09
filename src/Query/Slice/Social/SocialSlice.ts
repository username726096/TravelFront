import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddSocialDTO {
  text: string;
  url: string;
  Image?: File;
}

export interface UpdateSocialDTO {
  id: number;
  text: string;
  url: string;
  Image?: File | null;
  KeepImage: boolean;
}

export interface ResponseSocialDTO {
  id: number;
  text: string | null;
  url: string | null;
  image: string | null;
}

const urlOfSocial = `Social`;

const SocialSlice = createApi({
  reducerPath: "SocialApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Social"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllSocials: builder.query<ResponseSocialDTO[], void>({
      query: () => ({
        url: `/${urlOfSocial}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseSocialDTO[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllSocials):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllSocials):",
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
                type: "Social" as const,
                id,
              })),
              { type: "Social" as const, id: "LIST" },
            ]
          : [{ type: "Social" as const, id: "LIST" }],
    }),

    addSocial: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfSocial}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: [{ type: "Social", id: "LIST" }],
    }),

    updateSocial: builder.mutation<ApiResponse<ResponseSocialDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfSocial}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Social"],
    }),

    removeSocial: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfSocial}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Social", id },
      ],
    }),
  }),
});

export const {
  useGetAllSocialsQuery,
  useLazyGetAllSocialsQuery,
  useAddSocialMutation,
  useUpdateSocialMutation,
  useRemoveSocialMutation,
} = SocialSlice;

export default SocialSlice;