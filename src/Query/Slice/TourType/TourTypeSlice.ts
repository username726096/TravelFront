import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddTourType {
  Title: string;
}

export interface UpdateTourType {
  id: number;
  title: string;
}

export interface TourTypeResponse {
  id: number;
  title: string;
}

const urlOfTourType = `TourType`;

const TourTypeSlice = createApi({
  reducerPath: "TourTypeApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["TourType"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllTourTypes: builder.query<TourTypeResponse[], void>({
      query: () => ({
        url: `/${urlOfTourType}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<TourTypeResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllTourTypes):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllTourTypes):",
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
                type: "TourType" as const,
                id,
              })),
              "TourType",
            ]
          : ["TourType"],
    }),

    addTourType: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfTourType}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["TourType"],
    }),

    updateTourType: builder.mutation<ApiResponse<TourTypeResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfTourType}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["TourType"],
    }),

    removeTourType: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfTourType}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["TourType"],
    }),
  }),
});

export const {
  useGetAllTourTypesQuery,
  useAddTourTypeMutation,
  useUpdateTourTypeMutation,
  useRemoveTourTypeMutation,
  useLazyGetAllTourTypesQuery,
} = TourTypeSlice;

export default TourTypeSlice;