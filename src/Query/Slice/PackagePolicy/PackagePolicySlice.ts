import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddPackagePolicyDTO {
  P_Id: number;
  Image?: File;
  text: string;
  subtext: string;
  PolicyDetails?: CreatePackageDetailsDTO;
}

export interface CreatePackageDetailsDTO {
  text?: string | null;
  subtext?: string | null;
}

export interface CreatePackageDetailsWithDTOId {
  PolicyId: number;
  Policies: CreatePackageDetailsDTO[];
}

export interface UpdatePolicyDTO {
  id: number;
  Image?: File | null;
  text: string;
  subtext: string;
  KeepImage: boolean;
}

export interface UpdatePoliciesDetailsDTO {
  Id: number;
  text: string;
  subtext: string;
}

export interface PolicyDetailsResponseDTO {
  PackageDetailsId: number;
  PackageDetails: string;
  PackageDetailsSubtext: string;
}

export interface PolicyUpdateDTO {
  id: number;
  Image: string;
  text: string;
  subtext: string;
}

export interface PolicyWithDetailsResponseDTO {
  id: number;
  Image: string;
  text: string;
  subtext: string;
  Details: PolicyDetailsResponseDTO[];
}

const urlOfPackagePolicy = `PackagePolicy`;

const PackagePolicySlice = createApi({
  reducerPath: "PackagePolicyApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["PackagePolicy"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getByPackageId: builder.query<PolicyWithDetailsResponseDTO[], number>({
      query: (P_id) => ({
        url: `/${urlOfPackagePolicy}/by-package/${P_id}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<PolicyWithDetailsResponseDTO[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetByPackageId):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetByPackageId):",
              response
            );
          }
          return [];
        }
        return response.data;
      },
      providesTags: (result, _error, P_id) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "PackagePolicy" as const,
                id,
              })),
              { type: "PackagePolicy" as const, id: `LIST-${P_id}` },
            ]
          : [{ type: "PackagePolicy" as const, id: `LIST-${P_id}` }],
    }),

    add: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackagePolicy}/add`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["PackagePolicy"],
    }),

    addDetails: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackagePolicy}/add-details`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["PackagePolicy"],
    }),

    update: builder.mutation<ApiResponse<PolicyUpdateDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackagePolicy}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["PackagePolicy"],
    }),

    updateDetails: builder.mutation<ApiResponse<UpdatePoliciesDetailsDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackagePolicy}/update-details`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["PackagePolicy"],
    }),

    remove: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfPackagePolicy}/remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "PackagePolicy", id },
      ],
    }),

    removeDetails: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfPackagePolicy}/remove-details/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["PackagePolicy"],
    }),
  }),
});

export const {
  useGetByPackageIdQuery,
  useLazyGetByPackageIdQuery,
  useAddMutation,
  useAddDetailsMutation,
  useUpdateMutation,
  useUpdateDetailsMutation,
  useRemoveMutation,
  useRemoveDetailsMutation,
} = PackagePolicySlice;

export default PackagePolicySlice;