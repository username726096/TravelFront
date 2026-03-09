import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddBlogSection {
  Image?: File;
  BlogId: number;
  Text: string;
  Subtext: string;
}

export interface UpdateBlogSection {
  id: number;
  text: string;
  subText: string;
  Image?: File | null;
  Sequence: number;
  KeepImage: boolean;
}

export interface BlogSectionResponse {
  id: number;
  image: string | null;  
  text: string;          
  subtext: string;       
  sequence: number;
}

const urlOfBlogSection = `BlogSection`;

const BlogSectionSlice = createApi({
  reducerPath: "BlogSectionApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["BlogSection"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllBlogSections: builder.query<BlogSectionResponse[], number>({
      query: (blogId) => ({
        url: `/${urlOfBlogSection}/all/${blogId}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<BlogSectionResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {

        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {

          }
          return [];
        }
        return response.data;
      },
      providesTags: (result, _error, blogId) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "BlogSection" as const,
                id,
              })),
              { type: "BlogSection" as const, id: `LIST-${blogId}` },
            ]
          : [{ type: "BlogSection" as const, id: `LIST-${blogId}` }],
    }),

    addBlogSection: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfBlogSection}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["BlogSection"],
    }),

    updateBlogSection: builder.mutation<ApiResponse<boolean>, FormData>({
      query: (formData) => ({
        url: `/${urlOfBlogSection}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["BlogSection"],
    }),

    removeBlogSection: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfBlogSection}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "BlogSection", id },
      ],
    }),

    changeSequence: builder.mutation<ApiResponse<boolean>,FormData>({
      query: (formData) => ({
        url: `/${urlOfBlogSection}/change-sequence`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: (_result, _error) => [
        { type: "BlogSection" },
      ],
    }),
  }),
});

export const {
  useGetAllBlogSectionsQuery,
  useLazyGetAllBlogSectionsQuery,
  useAddBlogSectionMutation,
  useUpdateBlogSectionMutation,
  useRemoveBlogSectionMutation,
  useChangeSequenceMutation,
} = BlogSectionSlice;

export default BlogSectionSlice;