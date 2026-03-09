import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { BlogResponse } from "./BlogSlice";


interface BlogState {
  Blogs: BlogResponse[];
  selectedBlog: BlogResponse | null;
}

const initialState: BlogState = {
  Blogs: [],
  selectedBlog: null,
};

const Blog = createSlice({
  name: "Blog",
  initialState,
  reducers: {
    setBlogs(state, action: PayloadAction<BlogResponse[]>) {
      state.Blogs = action.payload;
    },
    setSelectedBlog(state, action: PayloadAction<BlogResponse | null>) {
      state.selectedBlog = action.payload;
    },
    clearBlogs(state) {
      state.Blogs = [];
      state.selectedBlog = null;
    },
  },
});

export const { setBlogs, setSelectedBlog, clearBlogs } = Blog.actions;

export default Blog.reducer;