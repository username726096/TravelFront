import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddTestimonial {
  writer: string;
  subtext: string;
  Writer_info: string;

}

export interface UpdateTestimonial {
    id:number;
  writer: string;
  subtext: string;
  Writer_info: string;

}

export interface TestimonialResponse {
  id:number;
  writer: string;
  subtext: string;
  writer_info: string;
}

const urlOfTestimonial = `Testimonial`;

const TestimonialSlice = createApi({
  reducerPath: "TestimonialApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Testimonial"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllTestimonials: builder.query<TestimonialResponse[], void>({
      query: () => ({
        url: `/${urlOfTestimonial}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<TestimonialResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllTestimonials):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllTestimonials):",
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
                type: "Testimonial" as const,
                id,
              })),
              "Testimonial",
            ]
          : ["Testimonial"],
    }),

    addTestimonial: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfTestimonial}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Testimonial"],
    }),

    updateTestimonial: builder.mutation<ApiResponse<TestimonialResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfTestimonial}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Testimonial"],
    }),

    removeTestimonial: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfTestimonial}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Testimonial"],
    }),
  }),
});

export const {
  useGetAllTestimonialsQuery,
  useAddTestimonialMutation,
  useUpdateTestimonialMutation,
  useRemoveTestimonialMutation,
  useLazyGetAllTestimonialsQuery,
} = TestimonialSlice;

export default TestimonialSlice;