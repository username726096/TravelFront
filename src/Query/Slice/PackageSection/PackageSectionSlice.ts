import { createApi } from '@reduxjs/toolkit/query/react';
import axiosBaseQuery from '../../Url/baseQuery';

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

// ── Request DTOs ────────────────────────────────────────────────────────

export interface CreatePackageSectionDTO {
  packageId: number;
  text: string;
  subtext: string;
  image?: File | null;
}

export interface UpdatePackageSectionDTO {
  id: number;
  text: string;
  subtext: string;
  image?: File | null;
  sequence: number;
  keepImage: boolean;
}

// ── Response Types ──────────────────────────────────────────────────────

export interface PackageFeatureHighlightDTO {
  id: number;
  text?: string | null;
  subtext?: string | null;
}

export interface PackageItineraryDetailDTO {
  id: number;
  question?: string | null;
  answer?: string | null;
}

export interface PackageExtraHighlightDTO {
  id: number;
  text?: string | null;
  subtext?: string | null;
}

export interface PackagePolicyDTO {
  id: number;
  image?: string | null;
  text?: string | null;
  subtext?: string | null;
}

export interface PackagePolicyDetailDTO {
  policyId: number;
  packageDetailsId: number;
  packageDetails?: string | null;
  packageDetailsSubtext?: string | null;
}

export interface PackagePolicySectionDTO {
  headers: PackagePolicyDTO[];
  details: PackagePolicyDetailDTO[];
}

export interface PackageInclusionDTO {
  id: number;
  image?: string | null;
  title?: string | null;
}

export interface PackageInclusionDetailDTO {
  id: number;
  text?: string | null;
  subtext?: string | null;
}

export interface PackageExclusionDTO {
  id: number;
  image?: string | null;
  title?: string | null;
}

export interface PackageExclusionDetailDTO {
  id: number;
  text?: string | null;
  subtext?: string | null;
}

export interface PackageInclusionExclusionDTO {
  inclusions: PackageInclusionDTO[];
  inclusionDetails: PackageInclusionDetailDTO[];
  exclusions: PackageExclusionDTO[];
  exclusionDetails: PackageExclusionDetailDTO[];
}

export interface PackageSectionById {
  id?: number | null;
  text?: string | null;
  subtext?: string | null;
  image?: string | null;
  sequence?: number | null;
  name?: string | null;
  p_id?: number | null;
  features?: PackageFeatureHighlightDTO[];
  itinerary?: PackageItineraryDetailDTO[];
  extras?: PackageExtraHighlightDTO[];
  policy?: PackagePolicySectionDTO | null;
  inclusionExclusion?: PackageInclusionExclusionDTO | null;
}

export interface PackageSectionSequenceResponseDTO {
  id: number;
  sequence: number;
}

// ── API Slice ───────────────────────────────────────────────────────────

const PACKAGE_SECTION = 'PackageSection';

export const packageSectionApi = createApi({
  reducerPath: 'packageSectionApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['PackageSection', 'PackageSectionDetail'],
  endpoints: (builder) => ({

    getPackageSectionById: builder.query<PackageSectionById, number>({
      query: (id) => ({
        url: `/${PACKAGE_SECTION}/PackageSection/${id}`,
        method: 'GET',
      }),
      transformResponse: (response: ApiResponse<PackageSectionById>) => response.data ?? {},
      providesTags: (_result, _error, id) =>
        _result ? [{ type: 'PackageSectionDetail', id }] : [],
    }),

    createPackageSection: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${PACKAGE_SECTION}`,
        method: 'POST',
        data: formData,
      }),
      invalidatesTags: ['PackageSection'],
    }),

    updatePackageSection: builder.mutation<ApiResponse<PackageSectionById>, FormData>({
      query: (formData) => ({
        url: `/${PACKAGE_SECTION}`,
        method: 'PUT',
        data: formData,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        const id = Number(arg.get('id'));
        if (!isNaN(id)) {
          try {
            await queryFulfilled;
            dispatch(
              packageSectionApi.util.invalidateTags([
                { type: 'PackageSectionDetail', id },
                'PackageSection',
              ])
            );
          } catch {}
        }
      },
      invalidatesTags: ['PackageSection'],
    }),

    deletePackageSection: builder.mutation<ApiResponse<string>, number>({
      query: (id) => ({
        url: `/${PACKAGE_SECTION}/Remove/${id}`,
        method: 'PUT',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'PackageSectionDetail', id },
        'PackageSection',
      ],
    }),

    changeSequence: builder.mutation<ApiResponse<PackageSectionSequenceResponseDTO>,
      { id: number; sequence: number }
    >({
      query: ({ id, sequence }) => ({
        url: `/${PACKAGE_SECTION}/ChangeSequence`,
        method: 'PUT',
        data: { id, sequence },
      }),
      invalidatesTags: ['PackageSection'],
    }),

  }),
});

export const {
  useGetPackageSectionByIdQuery,
  useCreatePackageSectionMutation,
  useUpdatePackageSectionMutation,
  useDeletePackageSectionMutation,
  useChangeSequenceMutation,
} = packageSectionApi;

export default packageSectionApi;