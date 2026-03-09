import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddGallery {
  Image: File;
  ImageType: number;
  isImage: boolean;

}

export interface RemoveGallery {
    id:number;
isImage: boolean;
}

export interface GalleryResponse {
  id:number;
  image: string;
  imageType: number;
}

const urlOfGallery = `Gallery`;

const GallerySlice = createApi({
  reducerPath: "GalleryApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Gallery"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
   getAllGallerys: builder.query<GalleryResponse[], boolean>({
  query: (isImage) => ({
    url: `/${urlOfGallery}/GetAll?isImage=${isImage}`, // Add query parameter to URL
    method: "GET",
    // Remove body - GET requests don't use body
  }),
  transformResponse: (response: ApiResponse<GalleryResponse[]>) => {
    if (process.env.NODE_ENV !== "production") {
      console.log(
        "Raw API Response (GetAllGallerys):",
        JSON.stringify(response, null, 2)
      );
    }
    if (response.statusCode !== 200 || !response.data) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          "API response unsuccessful or no data (GetAllGallerys):",
          response
        );
      }
      return [];
    }
    return response.data;
  },
  providesTags: (result, isImage) => 
    result
      ? [
          ...result.map(({ id }) => ({
            type: "Gallery" as const,
            id: `${isImage ? 'image' : 'video'}-${id}`, 
          })),
          { type: "Gallery", id: isImage ? 'IMAGES' : 'VIDEOS' },
        ]
      : [{ type: "Gallery", id: isImage ? 'IMAGES' : 'VIDEOS' }],
}),
    addGallery: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfGallery}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Gallery"],
    }),

    updateGallery: builder.mutation<ApiResponse<GalleryResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfGallery}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Gallery"],
    }),

    removeGallery: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfGallery}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Gallery"],
    }),
  }),
});

export const {
  useGetAllGallerysQuery,
  useAddGalleryMutation,
  useUpdateGalleryMutation,
  useRemoveGalleryMutation,
  useLazyGetAllGallerysQuery,
} = GallerySlice;

export default GallerySlice;