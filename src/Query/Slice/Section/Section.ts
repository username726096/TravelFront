import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface SectionResponse {
  id: number;
  name: string;
  altText: string | null;
  imageUrl: string | null;
  text: string;
  Sequence : number;
}
interface SectionState {
  sections: SectionResponse[];
  selectedSection: SectionResponse | null;
}

const initialState: SectionState = {
  sections: [],
  selectedSection: null,
};

const Section = createSlice({
  name: "Section",
  initialState,
  reducers: {
    setSections(state, action: PayloadAction<SectionResponse[]>) {
      state.sections = action.payload;
    },
    setSelectedSection(state, action: PayloadAction<SectionResponse | null>) {
      state.selectedSection = action.payload;
    },
    clearSections(state) {
      state.sections = [];
      state.selectedSection = null;
    },
  },
});

export const { setSections, setSelectedSection, clearSections } = Section.actions;

export default Section.reducer;