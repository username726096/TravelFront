import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { GalleryResponse } from "./GallerySlice";




interface GalleryState {
  Images: GalleryResponse[];
  Videos: GalleryResponse[];

}

const initialState: GalleryState = {
  Videos: [],
  Images: [],
};

const Gallery = createSlice({
  name: "Gallery",
  initialState,
  reducers: {
    setGalleryImage(state, action: PayloadAction<GalleryResponse[]>) {
      state.Images = action.payload;
    },
        setGalleryVideo(state, action: PayloadAction<GalleryResponse[]>) {
      state.Videos = action.payload;
    },

    clearGallerys(state) {
      state.Images = [];
      state.Videos = [];
    },
  },
});

export const { setGalleryImage, setGalleryVideo, clearGallerys } = Gallery.actions;

export default Gallery.reducer;