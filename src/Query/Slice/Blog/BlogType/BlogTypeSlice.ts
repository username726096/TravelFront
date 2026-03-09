import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../../Url/baseQuery";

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

const urlOfBlogType = `BlogType`;

const BlogTypeSlice = createApi({
  reducerPath: "BlogTypeApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["BlogType"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllBlogTypes: builder.query<ResponseImageTypeDTO[], void>({
      query: () => ({
        url: `/${urlOfBlogType}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseImageTypeDTO[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllBlogTypes):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllBlogTypes):",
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
                  type: "BlogType" as const,
                  id: id,
                })),
                "BlogType",
              ]
            : ["BlogType"],
      }),
    addBlogType: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfBlogType}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: [{ type: "BlogType", id: "LIST" }],
    }),

    updateBlogType: builder.mutation<ApiResponse<ResponseImageTypeDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfBlogType}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["BlogType"],
    }),

    removeBlogType: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfBlogType}/Remove/${id}`,
        method: "PUT",
      }),
 invalidatesTags: (_result, _error, id) => [
        { type: "BlogType", id },
      ],
    }),
  }),
});

export const {
  useGetAllBlogTypesQuery,
  useLazyGetAllBlogTypesQuery,
  useAddBlogTypeMutation,
  useUpdateBlogTypeMutation,
  useRemoveBlogTypeMutation,
} = BlogTypeSlice;

export default BlogTypeSlice;