import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddExplore {
  title: string;
  subtext: string;
  Image: File;
  color: string;
  tourtype: number;

}

export interface UpdateExplore {
  id: number;
  title: string;
  subtext: string;
  Image?: File | null;
  color: string;
  tourtype: number;
}

export interface ExploreResponse {
  id: number;
  title: string;
  subtext: string;
  image: string;
  color: string;
  tourtype: string;
}

const urlOfExplore = `Explore`;

const ExploreSlice = createApi({
  reducerPath: "ExploreApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Explore"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllExplores: builder.query<ExploreResponse[], void>({
      query: () => ({
        url: `/${urlOfExplore}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ExploreResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllExplores):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllExplores):",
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
                type: "Explore" as const,
                id,
              })),
              "Explore",
            ]
          : ["Explore"],
    }),

    addExplore: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExplore}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Explore"],
    }),

    updateExplore: builder.mutation<ApiResponse<ExploreResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExplore}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Explore"],
    }),

    removeExplore: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfExplore}/Remove/${id}`,
        method: "PUT",
   
      }),
      invalidatesTags: ["Explore"],
    }),
  }),
});

export const {
  useGetAllExploresQuery,
  useAddExploreMutation,
  useUpdateExploreMutation,
  useRemoveExploreMutation,
  useLazyGetAllExploresQuery,
} = ExploreSlice;

export default ExploreSlice;