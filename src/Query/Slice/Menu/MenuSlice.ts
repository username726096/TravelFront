import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../Url/baseQuery";

export interface ApiResponse<T> {
  status: string;
  statusCode: number;
  message: string;
  data: T;
}

export interface UpdateMenuDTO {
  id: number;
  url?: string | null;
  text: string;
}

export interface ResponseMenuDTO {
  id: number;
  url: string | null;
  text: string;
  MasterId: number | null;
}

const urlOfMenu = `Menu`;

const MenuSlice = createApi({
  reducerPath: "MenuApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Menu"],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getAllMenus: builder.query<ResponseMenuDTO[], void>({
      query: () => ({
        url: `/${urlOfMenu}/GetAll`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<ResponseMenuDTO[]>) => {
        if (process.env.NODE_ENV !== "production") {
          console.log(
            "Raw API Response (GetAllMenus):",
            JSON.stringify(response, null, 2)
          );
        }
        if (response.statusCode !== 200 || !response.data) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(
              "API response unsuccessful or no data (GetAllMenus):",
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
                type: "Menu" as const,
                id,
              })),
              { type: "Menu" as const, id: "LIST" },
            ]
          : [{ type: "Menu" as const, id: "LIST" }],
    }),

    updateMenu: builder.mutation<ApiResponse<string>, FormData>({
      query: (formData) => ({
        url: `/${urlOfMenu}/update`,
        method: "PUT",
        data: formData,
      }),
      invalidatesTags: ["Menu"],
    }),

    removeMenu: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/${urlOfMenu}/Remove/${id}`,
        method: "PUT",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Menu", id },
      ],
    }),
  }),
});

export const {
  useGetAllMenusQuery,
  useLazyGetAllMenusQuery,
  useUpdateMenuMutation,
  useRemoveMenuMutation,
} = MenuSlice;

export default MenuSlice;