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
export interface AddSection {
  Title: string;
  Description?: string;
  Image?: File | null;
  Name: string;
  isImage: boolean;
}

export interface UpdateSection {
  Id: number;
  Title: string;
  Description?: string;
  Image?: File | null;
  Name: string;
  KeepImage: boolean;
  isImage: boolean;
}

export interface SectionResponse {
  id: number;
  name: string;
  altText: string | null;
  imageUrl: string | null;
  text: string;
  Sequence : number;
}

export interface PackageSectionSequenceDTO {
  id: number;
  sequence: number;
}

export interface PackageSectionSequenceResponseDTO {
  id: number;
  sequence: number;
}

// API Slice
const urlOfSection = `Section`;

const SectionSlice = createApi({
  reducerPath: "SectionApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Section"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    // Get All Sections
    getAllSections: builder.query<SectionResponse[], void>({
      query: () => ({
        url: `/${urlOfSection}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<SectionResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllSections):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllSections):",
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
                type: "Section" as const,
                id,
              })),
              "Section",
            ]
          : ["Section"],
    }),

    // Add Section
    addSection: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfSection}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Section"],
    }),

    // Update Section
    updateSection: builder.mutation<ApiResponse<SectionResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfSection}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Section"],
    }),

    // Remove Section
    removeSection: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfSection}/Remove/${id}`,
        method: "PUT"
      }),
      invalidatesTags: ["Section"],
    }),

    // Change Sequence
 changeSectionSequence: builder.mutation<PackageSectionSequenceDTO, PackageSectionSequenceDTO>({
  query: (data) => ({
    url: `/${urlOfSection}/ChangeSequence`,
    method: "PUT",
    data: data,
  }),
  invalidatesTags: ["Section"],
}),
  }),
});

// Export hooks
export const {
  useGetAllSectionsQuery,
  useAddSectionMutation,
  useUpdateSectionMutation,
  useRemoveSectionMutation,
  useChangeSectionSequenceMutation,
} = SectionSlice;

export default SectionSlice;