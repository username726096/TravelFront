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
export interface CreateItineraryPackageDTO {
  Question: string;
  Answer: string;
  P_id?: number | null;
}

export interface UpdateItineraryDTO {
  id: number;
  Question: string;
  Answer: string;
  isPackage: boolean;
}

export interface ItineraryResponseDTO {
  id: number;
  question: string | null;
  answer: string | null;
}


const urlOfItinerary = `Iteniery`; 

const ItinerarySlice = createApi({
  reducerPath: "itineraryApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Itinerary", "PackageSection"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    // Get All Itineraries
    getAllItineraries: builder.query<ItineraryResponseDTO[], void>({
      query: () => ({
        url: `/${urlOfItinerary}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ItineraryResponseDTO[]>) => {
        if (response.statusCode !== 200 || !response.data) {
          return [];
        }
        return response.data;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "Itinerary" as const,
                id,
              })),
              "Itinerary",
            ]
          : ["Itinerary"],
    }),

    // Get Itineraries By Package ID
    getItinerariesByPackageId: builder.query<ItineraryResponseDTO[], number>({
      query: (packageId) => ({
        url: `/${urlOfItinerary}/GetByPackageId`,
        method: "GET",
        params: { packageid: packageId.toString() },
      }),
      transformResponse: (response: ApiResponse<ItineraryResponseDTO[]>) => {
        if (response.statusCode !== 200 || !response.data) {
          return [];
        }
        return response.data;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "Itinerary" as const,
                id,
              })),
              "Itinerary",
            ]
          : ["Itinerary"],
    }),

    // Add Itinerary (works for both Experience and Package based on P_id presence)
    addItinerary: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfItinerary}`,
        method: "POST",
        data: formData,
      }),
   invalidatesTags: (_result, _error, formData) => {
        const packageId = formData.get("P_id");
        return [
          "Itinerary",
          ...(packageId ? [{ type: "PackageSection" as const, id: Number(packageId) }] : []),
        ];
      },
    }),

    updateItinerary: builder.mutation<ApiResponse<ItineraryResponseDTO>, FormData>({
      query: (formData) => ({
        url: `/${urlOfItinerary}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: (_result, _error, formData) => {
        const packageId = formData.get("P_id");
        return [
          "Itinerary",
          ...(packageId ? [{ type: "PackageSection" as const, id: Number(packageId) }] : []),
        ];
      },
    }),

    removeItinerary: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfItinerary}/Remove/${id}`,
        method: "PUT",
    
      }),
      invalidatesTags: ["Itinerary"],
    }),
  }),
});

export const {
  useGetAllItinerariesQuery,
  useGetItinerariesByPackageIdQuery,
  useAddItineraryMutation,
  useUpdateItineraryMutation,
  useRemoveItineraryMutation,
} = ItinerarySlice;

export default ItinerarySlice;