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
  export interface AddExperience {
    title: string;
    featured_Image: File;
    subtext: string;
  }

  export interface UpdateExperience {
    id: number;
    title: string;
    featured_Image?: File | null;
    subtext: string;
  }

  export interface ExperienceResponse {
    id: number;
    title: string;
    featured_Image: string;
    subtext?:string;
  }

  const urlOfExperience = `Experience`;

  const ExperienceSlice = createApi({
    reducerPath: "ExperienceApi",
    baseQuery: axiosBaseQuery(),
    tagTypes: ["Experience"],
    refetchOnFocus: true,
    refetchOnReconnect: true,
    endpoints: (builder) => ({
      // Get All Experiences
      getAllExperiences: builder.query<ExperienceResponse[], void>({
        query: () => ({
          url: `/${urlOfExperience}/GetAll`,
          method: "GET",
        }),
        transformResponse: (response: ApiResponse<ExperienceResponse[]>) => {
          if (process.env.NODE_ENV !== "production") {
            console.log(
              "Raw API Response (GetAllExperiences):",
              JSON.stringify(response, null, 2)
            );
          }
          if (response.statusCode !== 200 || !response.data) {
            if (process.env.NODE_ENV !== "production") {
              console.warn(
                "API response unsuccessful or no data (GetAllExperiences):",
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
                  type: "Experience" as const,
                  id: id,
                })),
                "Experience",
              ]
            : ["Experience"],
      }),

      // Add Experience
      addExperience: builder.mutation<ApiResponse<string>, FormData>({
        query: (formData) => ({
          url: `/${urlOfExperience}`,
          method: "POST",
          data: formData,
        }),
        invalidatesTags: ["Experience"],
      }),

      // Update Experience
      updateExperience: builder.mutation<ApiResponse<boolean>, FormData>({
        query: (formData) => ({
          url: `/${urlOfExperience}`,
          method: "PUT",
          data: formData,
        }),
        invalidatesTags: ["Experience"],
      }),

      // Remove Experience
      removeExperience: builder.mutation<ApiResponse<string>, number>({
        query: (id) => ({
          url: `/${urlOfExperience}/Remove/${id}`,
          method: "PUT",
        
        }),
        invalidatesTags: (_result, _error, id) => [
        { type: "Experience", id },
      ],
      }),
    }),
  });

  // Export hooks
  export const {
    useGetAllExperiencesQuery,
    useAddExperienceMutation,
    useUpdateExperienceMutation,
    useRemoveExperienceMutation,
  } = ExperienceSlice;

  export default ExperienceSlice;