import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface AddPackage {
  Name: string;
  Image: File;
  destination: string;
  isActive: boolean;
  subtext: string;
  Start_location: string;
  end_location: string;
  isforeign: boolean;
  tour_type: number;
  Duration: string;
  theme: string;
  language: string;
  Group_Size: string;
  Price: number;
  discountedprice: number;
  Duration_details: string;
  Duration_details_with_location: string;
  included_experiences?: number[];
}

export interface UpdatePackage {
  id: number;
  Name: string;
  Image?: File | null;
  destination: string;
  subtext: string;
  Start_location: string;
  end_location: string;
  isforeign: boolean;
  tour_type: number;
  Duration: string;
  theme: string;
  language: string;
  Group_Size: string;
  Price: number;
  discountedprice: number;
  Duration_details: string;
  Duration_details_with_location: string;
  included_experiences?: number[];
}

export interface PackageResponse {
  id: number;
  name: string;
  duration_details: string;
  duration_details_with_location: string;
  price: number;
  featureImage: string;
  tourTypeId?: number;
  tourTypeName?: string;
  discount? :number;
  duration : string;
  destination :string;
}

export interface ExperienceForPackage {
  id: number;
  name: string;
}

export interface InsertResultSectionPackage {
  id: number;
}

export interface PackageGetByIdDTO {
  id: number;
  package_detail_Id: number;
  name: string;
  featureImage: string;
  destination: string;
  subtext: string;
  valid_till: string;
  createdate: string;


  start_location: string;
  end_location: string;
  isforeign: boolean;
  tour_type: string;
  duration: string;
  theme: string;
  language: string;
  group_Size: string;
  price: number;
  discountedprice: number;
  sectionIds: number[];
  duration_details: string;
  age_Group: string;

  duration_details_with_location: string;
  experiences: ExperienceForPackage[];
}

const urlOfPackage = `Package`;

const PackageSlice = createApi({
  reducerPath: "PackageApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Package"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllPackages: builder.query<PackageResponse[], void>({
      query: () => ({
        url: `/${urlOfPackage}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<PackageResponse[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllPackages):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllPackages):",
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
                type: "Package" as const,
                id,
              })),
              "Package",
            ]
          : ["Package"],
    }),

getPackageById: builder.query<PackageGetByIdDTO, number>({
  query: (packageid) => ({
    url: `/${urlOfPackage}/${packageid}`,
    method: "GET",
  }),
  transformResponse: (response: ApiResponse<PackageGetByIdDTO>) => {
    if (process.env.NODE_ENV !== "production") {
      console.log(
        "Raw API Response (GetPackageById):",
        JSON.stringify(response, null, 2)
      );
    }
    if (response.statusCode !== 200 || !response.data) {
      throw new Error(response.message || "Failed to fetch package");
    }
    return response.data;
  },
  providesTags: (_result, _error, id) => [{ type: "Package", id }],
}),

    addPackage: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackage}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["Package"],
    }),

    updatePackage: builder.mutation<ApiResponse<PackageResponse>, FormData>({
      query: (formData) => ({
        url: `/${urlOfPackage}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Package"],
    }),

    removePackage: builder.mutation<ApiResponse<string>, number>({  
      query: (id) => ({
        url: `/${urlOfPackage}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Package"],
    }),
    getPackageByExperienceId: builder.query<PackageResponse[], number>({
  query: (packageid) => ({
    url: `/${urlOfPackage}/GetByExperienceID/${packageid}`,
    method: "GET",
  }),
  transformResponse: (response: ApiResponse<PackageResponse[]>) => {
    if (process.env.NODE_ENV !== "production") {
      console.log(
        "Raw API Response (GetPackageById):",
        JSON.stringify(response, null, 2)
      );
    }
    if (response.statusCode !== 200 || !response.data) {
      throw new Error(response.message || "Failed to fetch package");
    }
    return response.data;
  },
  providesTags: (_result, _error, id) => [{ type: "Package", id }],
}),
  }),
});

export const {
  useGetAllPackagesQuery,
  useGetPackageByIdQuery,
  useAddPackageMutation,
  useUpdatePackageMutation,
  useRemovePackageMutation,
  useGetPackageByExperienceIdQuery,
  useLazyGetAllPackagesQuery,
} = PackageSlice;

export default PackageSlice;