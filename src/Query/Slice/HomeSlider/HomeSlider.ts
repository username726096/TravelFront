import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";


// API Response Type (matching your C# Response<T> class)
export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

// Types/Interfaces
export interface AddHomeSlider {
  text: string;
  SubText: string;
  Image: File;
}

export interface UpdateHomeSlider {
  Id: number;
  text: string;
  SubText: string;
  Image?: File | null;
}

export interface HomeSliderItem {
  id: number;
  text: string;
  subText: string;
  image: string;
 
}

// API Slice
const urlOfHomeSlider = `HomeSlider`;

const HomeSliderSlice = createApi({
  reducerPath: "HomeSliderApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["HomeSlider"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    // Get All Home Sliders
    getAllHomeSliders: builder.query<HomeSliderItem[], void>({
      query: () => ({
        url: `/${urlOfHomeSlider}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<HomeSliderItem[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllHomeSliders):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllHomeSliders):",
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
                type: "HomeSlider" as const,
                id,
              })),
              "HomeSlider",
            ]
          : ["HomeSlider"],
    }),

    // Add Home Slider
    addHomeSlider: builder.mutation<ApiResponse<{ id: number }>, FormData>({
      query: (formData) => ({
        url: `/${urlOfHomeSlider}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["HomeSlider"],
    }),

    // Update Home Slider
    updateHomeSlider: builder.mutation<ApiResponse<{ id: number }>, FormData>({
      query: (formData) => ({
        url: `/${urlOfHomeSlider}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["HomeSlider"],
    }),

    // Remove Home Slider
    removeHomeSlider: builder.mutation<ApiResponse<void>, number>({
      query: (id) => ({
        url: `/${urlOfHomeSlider}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["HomeSlider"],
    }),
  }),
});

// Export hooks
export const {
  useGetAllHomeSlidersQuery,
  useAddHomeSliderMutation,
  useUpdateHomeSliderMutation,
  useRemoveHomeSliderMutation,
} = HomeSliderSlice;

export default HomeSliderSlice;


