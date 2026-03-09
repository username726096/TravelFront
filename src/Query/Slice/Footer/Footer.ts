import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ResponseSocialDTO } from "../Social/SocialSlice";
import type { ResponseFooterDTO } from "./FooterSlice";


interface FooterState {
  Socials: ResponseSocialDTO[];
  FooterText:string | null;
  FooterDetails:ResponseFooterDTO[];
  
}

const initialState: FooterState = {
  Socials: [],
  FooterText: null,
  FooterDetails : []
};

const Footer = createSlice({
  name: "Footer",
  initialState,
  reducers: {
    setFooters(state, action: PayloadAction<ResponseFooterDTO[]>) {
      state.FooterDetails = action.payload;
    },
       setSocials(state, action: PayloadAction<ResponseSocialDTO[]>) {
      state.Socials = action.payload;
    },
    setFooterText(state, action: PayloadAction<string | null>) {
      state.FooterText = action.payload;
    },

  },
});

export const { setFooters, setFooterText,setSocials } = Footer.actions;

export default Footer.reducer;