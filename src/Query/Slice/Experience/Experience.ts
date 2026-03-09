import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ExperienceResponse } from "./ExperienceSlice";



interface ExperienceState {
  Experiences : ExperienceResponse[];
  selectedExperience: ExperienceResponse | null;
}

const initialState: ExperienceState = {
  selectedExperience: null,
  Experiences:[],
};

const Experience = createSlice({
  name: "Experience",
  initialState,
  reducers: {
       setExperiences(state, action: PayloadAction<ExperienceResponse[]>) {
         state.Experiences = action.payload;
       },
    setSelectedExperience(state, action: PayloadAction<ExperienceResponse | null>) {
      state.selectedExperience = action.payload;
    },
    
    clearSelectedExperience(state) {
      state.selectedExperience = null;
    },
  },
});

export const { 
  setSelectedExperience, 
  clearSelectedExperience ,
  setExperiences
} = Experience.actions;

export default Experience.reducer;