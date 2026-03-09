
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
export interface CreatePackageFeatureDTO {
  P_Id: number;
  text: string;
  subtext: string;
}

export interface UpdatePackageFeatureDTO {
  id: number;
  text: string;
  subtext: string;
}

export interface PackageFeatureResponseDTO {
  id: number;
  text: string;
  subtext: string;
}

export interface ResponseExtraFeature {
  id: number;
  text: string;
  subtext: string;
}

// API Slice
const urlOfPackageFeature = `PackageFeature`;

const PackageFeatureSlice = createApi({
  reducerPath: "packageFeatureApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["PackageFeature"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    // Get All Package Features By Package ID
    getPackageFeaturesByPackageId: builder.query<ResponseExtraFeature[], number>({
      query: (P_id) => ({
        url: `/${urlOfPackageFeature}/GetByPackageId/${P_id}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseExtraFeature[]>) => {
        if (response.statusCode !== 200 || !response.data) {
          return [];
        }
        return response.data;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "PackageFeature" as const,
                id,
              })),
              "PackageFeature",
            ]
          : ["PackageFeature"],
    }),

    // Add Package Feature
    addPackageFeature: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackageFeature}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["PackageFeature"],
    }),

    // Update Package Feature
    updatePackageFeature: builder.mutation<
      ApiResponse<PackageFeatureResponseDTO>,
      FormData
    >({
      query: (formData) => ({
        url: `/${urlOfPackageFeature}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["PackageFeature"],
    }),

    // Remove Package Feature
    removePackageFeature: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfPackageFeature}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["PackageFeature"],
    }),
  }),
});

// Export hooks
export const {
  useGetPackageFeaturesByPackageIdQuery,
  useAddPackageFeatureMutation,
  useUpdatePackageFeatureMutation,
  useRemovePackageFeatureMutation,
} = PackageFeatureSlice;

export default PackageFeatureSlice;