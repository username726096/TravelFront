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
export interface AddStoryImage {
  Image: File;
}

export interface StoryImageResponse {
  id: number;
  image: string;
}

// API Slice
const urlOfStory = `Story`;

const StorySlice = createApi({
  reducerPath: "storyApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["story"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    // Get All Story Images
    getAllStoryImages: builder.query<StoryImageResponse[], void>({
      query: () => ({
        url: `/${urlOfStory}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<StoryImageResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (getAllStoryImages):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (getAllStoryImages):",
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
                type: "story" as const,
                id,
              })),
              "story",
            ]
          : ["story"],
    }),

    // Add Story Image
    addStoryImage: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfStory}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["story"],
    }),

    // Remove Story Image
    removeStoryImage: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfStory}/Remove/${id}`,
        method: "PUT",
            }),
      invalidatesTags: ["story"],
    }),
  }),
});

// Export hooks
export const {
  useGetAllStoryImagesQuery,
  useAddStoryImageMutation,
  useRemoveStoryImageMutation,
} = StorySlice;

export default StorySlice;