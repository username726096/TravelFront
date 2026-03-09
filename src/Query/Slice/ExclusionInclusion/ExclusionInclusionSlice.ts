import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddInclusion {
  title: string;
  Image?: File;
  P_id: number;
  isInclusion: boolean;
  inclusionDetails: AddInclusionDetails;
}

export interface AddInclusionDetails {
  text: string;
  subtext: string;
}

export interface AddInclusionDetailsWithId {
  InclusionId: number;
  isInclusion: boolean;
  Inclusions: AddInclusionDetails[];
}

export interface UpdateInclusion {
  Id: number;
  title: string;
  Image?: File | null;
  isInclusion: boolean;
}

export interface UpdateInclusionDetails {
  Id: number;
  text: string;
  subtext: string;
  isInclusion: boolean;
}

export interface GetInclusionById {
  P_id: number;
  isInclusion: boolean;
}

export interface ExclusionDetailsResponseDTO {
  id: number;
  text: string;
  subtext: string;
}

export interface InclusionResponseDTO {
  id: number;
  Image: string | null;
  Title: string | null;
  InclusionDetails: ExclusionDetailsResponseDTO[] | null;
}

export interface InclusionResponseUpdateDTO {
  id: number;
  Image: string | null;
  Title: string;
}

const urlOfExclusionInclusion = `ExclusionInclusion`;

const ExclusionInclusionSlice = createApi({
  reducerPath: "ExclusionInclusionApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["ExclusionInclusion"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getByPackageId: builder.mutation<InclusionResponseDTO[], FormData>({
      query: (formData) => ({
        url: `/${urlOfExclusionInclusion}/get-by-package`,
        method: "POST",
        data: formData,
      }),
    }),

    add: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExclusionInclusion}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["ExclusionInclusion"],
    }),

    addDetails: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExclusionInclusion}/add-details`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["ExclusionInclusion"],
    }),

    update: builder.mutation<ApiResponse<boolean>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExclusionInclusion}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["ExclusionInclusion"],
    }),

    updateDetails: builder.mutation<ApiResponse<boolean>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExclusionInclusion}/update-details`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["ExclusionInclusion"],
    }),

    remove: builder.mutation<ApiResponse<boolean>, { id: number; isInclusion: boolean }>({
      query: ({ id, isInclusion }) => ({
        url: `/${urlOfExclusionInclusion}/Remove/${id}`,
        method: "PUT",
        params: { isInclusion: isInclusion.toString() },
      }),
      invalidatesTags: ["ExclusionInclusion"],
    }),

    removeDetails: builder.mutation<ApiResponse<boolean>, { id: number; isInclusion: boolean }>({
      query: ({ id, isInclusion }) => ({
        url: `/${urlOfExclusionInclusion}/remove-details/${id}`,
        method: "PUT",
        params:  { isInclusion: isInclusion.toString() },
      }),
      invalidatesTags: ["ExclusionInclusion"],
    }),
  }),
});

export const {
  useGetByPackageIdMutation,
  useAddMutation,
  useAddDetailsMutation,
  useUpdateMutation,
  useUpdateDetailsMutation,
  useRemoveMutation,
  useRemoveDetailsMutation,
} = ExclusionInclusionSlice;

export default ExclusionInclusionSlice;