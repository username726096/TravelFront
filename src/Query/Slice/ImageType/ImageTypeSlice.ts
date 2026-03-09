import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface ResponseImageTypeDTO {
  id: number;
  title: string;
}

const urlOfImageType = `ImageType`;

const ImageTypeSlice = createApi({
  reducerPath: "ImageTypeApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["ImageType"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllImageTypes: builder.query<ResponseImageTypeDTO[], void>({
      query: () => ({
        url: `/${urlOfImageType}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseImageTypeDTO[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllImageTypes):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllImageTypes):",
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
                type: "ImageType" as const,
                id,
              })),
              { type: "ImageType" as const, id: "LIST" },
            ]
          : [{ type: "ImageType" as const, id: "LIST" }],
    }),

    addImageType: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfImageType}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: [{ type: "ImageType", id: "LIST" }],
    }),

    updateImageType: builder.mutation<ApiResponse<ResponseImageTypeDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfImageType}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["ImageType"],
    }),

    removeImageType: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfImageType}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "ImageType", id },
      ],
    }),
  }),
});

export const {
  useGetAllImageTypesQuery,
  useLazyGetAllImageTypesQuery,
  useAddImageTypeMutation,
  useUpdateImageTypeMutation,
  useRemoveImageTypeMutation,
} = ImageTypeSlice;

export default ImageTypeSlice;