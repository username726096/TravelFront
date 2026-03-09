import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PackageGetByIdDTO, PackageResponse } from "./PackageSlice";
import type { TourTypeResponse } from "../TourType/TourTypeSlice";



interface PackageState {
  Packages: PackageResponse[];
  TourType :TourTypeResponse[];
  selectedPackage: PackageGetByIdDTO | null;
}

const initialState: PackageState = {
  Packages: [],
  selectedPackage: null,
  TourType : [],
};

const Package = createSlice({
  name: "Package",
  initialState,
  reducers: {
    setPackages(state, action: PayloadAction<PackageResponse[]>) {
      state.Packages = action.payload;
    },
      setTourType(state, action: PayloadAction<TourTypeResponse[]>) {
      state.TourType = action.payload;
    },
    setSelectedPackage(state, action: PayloadAction<PackageGetByIdDTO | null>) {
      state.selectedPackage = action.payload;
    },
    clearPackages(state) {
      state.Packages = [];
      state.selectedPackage = null;
    },
  },
});

export const { setPackages, setSelectedPackage, clearPackages ,setTourType } = Package.actions;

export default Package.reducer;