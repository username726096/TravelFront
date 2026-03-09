import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ResponseImageTypeDTO } from "./BlogTypeSlice";


interface BlogTypeState {
  BlogTypes: ResponseImageTypeDTO[];
  selectedBlogType: ResponseImageTypeDTO | null;
}

const initialState: BlogTypeState = {
  BlogTypes: [],
  selectedBlogType: null,
};

const BlogType = createSlice({
  name: "BlogType",
  initialState,
  reducers: {
    setBlogTypes(state, action: PayloadAction<ResponseImageTypeDTO[]>) {
      state.BlogTypes = action.payload;
    },
    setSelectedBlogType(state, action: PayloadAction<ResponseImageTypeDTO | null>) {
      state.selectedBlogType = action.payload;
    },
    clearBlogTypes(state) {
      state.BlogTypes = [];
      state.selectedBlogType = null;
    },
  },
});

export const { setBlogTypes, setSelectedBlogType, clearBlogTypes } = BlogType.actions;

export default BlogType.reducer;