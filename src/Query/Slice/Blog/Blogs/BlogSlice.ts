import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddBlog {
  Title: string;
  Featured_Image: File;
  BlogTypeId: number;
  Writer: string;
  subText: string;


}
export interface UpdateBlog {
    Id : number;
  Title: string;
  Featured_Image: File | null;
  BlogTypeId: number | null;
  Writer: string;
  subText: string;


}

export interface BlogResponse {
  id:number;
  title: string;
  featured_Image: string;
    writer: string;
  subText: string;
  createdAt: string;
  blogTypeTitle : string | null;
  blogTypeID:number | null;
}
       

const urlOfBlog = `Blog`;

const BlogSlice = createApi({
  reducerPath: "BlogApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Blog"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
   getAllBlogs: builder.query<BlogResponse[], void>({
  query: () => ({
    url: `/${urlOfBlog}`,
    method: "GET",
  }),
  transformResponse: (response: ApiResponse<BlogResponse[]>) => {
    if (process.env.NODE_ENV !== "production") {
      console.log(
        "Raw API Response (GetAllBlogs):",
        JSON.stringify(response, null, 2)
      );
    }
    if (response.statusCode !== 200 || !response.data) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          "API response unsuccessful or no data (GetAllBlogs):",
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
            type: "Blog" as const,
            id: `${isImage ? 'image' : 'video'}-${id}`, 
          })),
          { type: "Blog", id: isImage ? 'IMAGES' : 'VIDEOS' },
        ]
      : [{ type: "Blog", id: isImage ? 'IMAGES' : 'VIDEOS' }],
}),
    addBlog: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfBlog}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Blog"],
    }),

    updateBlog: builder.mutation<ApiResponse<BlogResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfBlog}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Blog"],
    }),

    removeBlog: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfBlog}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Blog"],
    }),
  }),
});

export const {
  useGetAllBlogsQuery,
  useAddBlogMutation,
  useUpdateBlogMutation,
  useRemoveBlogMutation,
  useLazyGetAllBlogsQuery,
} = BlogSlice;

export default BlogSlice;