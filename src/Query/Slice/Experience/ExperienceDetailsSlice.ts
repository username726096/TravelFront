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
export interface addExperienceDetails {
  title: string;
  subtext: string;
  Image?: File | null;
  Experience_Id: number;
}

export interface updateExperienceDetails {
  id: number;
  title: string;
  subtext: string;
  Image?: File | null;
  sequence: number;
  KeepImage: boolean;
}

export interface ExperienceDetailsListResponse {
  id: number;
  title: string;
  subtext: string;
  image: string | null;
  sequence: number;
}
export interface ExperienceDetailsResponse {
  id: number;
  title: string | null;
  subtext: string | null;
  image: string | null;
  experienceDetails: ExperienceDetailsListResponse[];
}

export interface experienceDetailsSequenceDTO {
  id: number;
  sequence: number;
}

export interface experienceDetailsSequenceResponseDTO {
  Id: number;
  Sequence: number;
}

// API Slice
const urlOfExperienceDetails = `ExperienceDetails`;

const experienceDetailsSlice = createApi({
  reducerPath: "experienceDetailsApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["experienceDetails"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    // Get All Experience Details By Experience Id
getAllExperienceDetailsByExperienceId: builder.query<
  ExperienceDetailsResponse,
  number
>({
  query: (ExperienceID) => ({
    url: `/${urlOfExperienceDetails}/GetAllByExperienceId/${ExperienceID}`,
    method: "GET",
  }),

  transformResponse: (
    response: ApiResponse<ExperienceDetailsResponse>
  ) => {
    if (response.statusCode !== 200 || !response.data) {
      throw new Error("ExperienceDetails not found");
    }
    return response.data;
  },

  providesTags: (result) =>
    result
      ? [
          { type: "experienceDetails", id: result.id },
          "experienceDetails",
        ]
      : ["experienceDetails"],
}),



    // Add Experience Details
    addExperienceDetails: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExperienceDetails}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["experienceDetails"],
    }),

    // Update Experience Details
    updateExperienceDetails: builder.mutation<ApiResponse<boolean>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExperienceDetails}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["experienceDetails"],
    }),

    // Remove Experience Details
    removeExperienceDetails: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfExperienceDetails}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["experienceDetails"],
    }),

    // Change Sequence
   changeExperienceDetailsSequence: builder.mutation<
  experienceDetailsSequenceResponseDTO,
  experienceDetailsSequenceDTO
>({
  query: (data) => ({
    url: `/${urlOfExperienceDetails}/ChangeSequence`,
    method: "PUT",
    data: data,
  }),
  invalidatesTags: ["experienceDetails"],
}),

  }),
});

// Export hooks
export const {
  useGetAllExperienceDetailsByExperienceIdQuery,
  useAddExperienceDetailsMutation,
  useUpdateExperienceDetailsMutation,
  useRemoveExperienceDetailsMutation,
  useChangeExperienceDetailsSequenceMutation,
} = experienceDetailsSlice;

export default experienceDetailsSlice;