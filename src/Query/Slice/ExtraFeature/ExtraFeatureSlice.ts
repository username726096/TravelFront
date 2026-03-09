import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface CreateExtraFeatureDTO {
  P_id: number;
  text: string;
  subtext: string;
}

export interface UpdateFeatureDTO {
  id: number;
  text: string;
  subtext: string;
}

export interface ResponseExtraFeature {
  id: number;
  text: string;
  subtext: string;
}

const urlOfExtraFeature = `ExtraFeature`;

const ExtraFeatureSlice = createApi({
  reducerPath: "ExtraFeatureApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["ExtraFeature"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllExtraFeatures: builder.query<ResponseExtraFeature[], number>({
      query: (P_id) => ({
        url: `/${urlOfExtraFeature}/GetAll/${P_id}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseExtraFeature[]>) => {
        if (process.env.NODE_ENV !== "production") {

        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllExtraFeatures):",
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
                type: "ExtraFeature" as const,
                id,
              })),
              { type: "ExtraFeature" as const, id: `LIST-${P_id}` },
            ]
          : [{ type: "ExtraFeature" as const, id: `LIST-${P_id}` }],
    }),

    addExtraFeature: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExtraFeature}`,
        method: "POST",
        data: formData,
      }),
      invalidatesTags: ["ExtraFeature"],
    }),

    updateExtraFeature: builder.mutation<ApiResponse<ResponseExtraFeature>, FormData>({
      query: (formData) => ({
        url: `/${urlOfExtraFeature}`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["ExtraFeature"],
    }),

    removeExtraFeature: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${urlOfExtraFeature}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "ExtraFeature", id },
      ],
    }),
  }),
});

export const {
  useGetAllExtraFeaturesQuery,
  useLazyGetAllExtraFeaturesQuery,
  useAddExtraFeatureMutation,
  useUpdateExtraFeatureMutation,
  useRemoveExtraFeatureMutation,
} = ExtraFeatureSlice;

export default ExtraFeatureSlice;