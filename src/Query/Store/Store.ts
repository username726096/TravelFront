import { configureStore } from "@reduxjs/toolkit";
import HomeSliderSlice from "../Slice/HomeSlider/HomeSlider";
import type { TypedUseSelectorHook } from "react-redux";
import {  useSelector } from "react-redux"
import PackageSlice from "../Slice/Package/PackageSlice";
import SectionSlice from "../Slice/Section/SectionSlice";
import SectionReducer from "../Slice/Section/Section";
import PackageReducer from "../Slice/Package/Package";

import ExperienceReducer from "../Slice/Experience/Experience";
import GalleryReducer from "../Slice/Gallery/Gallery";
import BlogReducer from "../Slice/Blog/Blogs/Blog";
import BlogTypeReducer from "../Slice/Blog/BlogType/BlogType";
import FooterReducer from "../Slice/Footer/Footer";

import ExperienceSlice from "../Slice/Experience/ExperienceSlice";
import StorySlice from "../Slice/Story/StorySlice";
import experienceDetailsSlice from "../Slice/Experience/ExperienceDetailsSlice";
import packageSectionApi from "../Slice/PackageSection/PackageSectionSlice";
import LifeStyleSlice from "../Slice/LifeStyle/LifeStyleSlice";
import ExploreSlice from "../Slice/Explore/ExploreSlice";
import ItinerarySlice from "../Slice/Itinerary/ItinerarySlice";
import TestimonialSlice from "../Slice/Testimonial/TestimonialSlice";
import GallerySlice from "../Slice/Gallery/GallerySlice";
import BlogSlice from "../Slice/Blog/Blogs/BlogSlice";
import TourTypeSlice from "../Slice/TourType/TourTypeSlice";
import BlogTypeSlice from "../Slice/Blog/BlogType/BlogTypeSlice";
import ImageTypeSlice from "../Slice/ImageType/ImageTypeSlice";
import BlogSectionSlice from "../Slice/Blog/BlogSection/BlogSectionSlice";
import SocialSlice from "../Slice/Social/SocialSlice";
import FooterSlice from "../Slice/Footer/FooterSlice";
import PackageFeatureSlice from "../Slice/PackageFeature/PackageFeatureSlice";
import ExtraFeatureSlice from "../Slice/ExtraFeature/ExtraFeatureSlice";
import PackagePolicySlice from "../Slice/PackagePolicy/PackagePolicySlice";
import ExclusionInclusionSlice from "../Slice/ExclusionInclusion/ExclusionInclusionSlice";


export const store = configureStore({
  reducer: {

    sections: SectionReducer,
    experience: ExperienceReducer,

    package: PackageReducer,
    gallery: GalleryReducer,
    Blog: BlogReducer,
    BlogType: BlogTypeReducer,
    Footer: FooterReducer,



    [HomeSliderSlice.reducerPath]: HomeSliderSlice.reducer,
    [PackageSlice.reducerPath]: PackageSlice.reducer,

    [SectionSlice.reducerPath]: SectionSlice.reducer,

    [ExperienceSlice.reducerPath]: ExperienceSlice.reducer,
    [StorySlice.reducerPath]: StorySlice.reducer,

    [experienceDetailsSlice.reducerPath]: experienceDetailsSlice.reducer,
    [packageSectionApi.reducerPath]: packageSectionApi.reducer,

    [LifeStyleSlice.reducerPath]: LifeStyleSlice.reducer,
    [ExploreSlice.reducerPath]: ExploreSlice.reducer,
    [ItinerarySlice.reducerPath]: ItinerarySlice.reducer,
    [TestimonialSlice.reducerPath]: TestimonialSlice.reducer,
 
    [GallerySlice.reducerPath]: GallerySlice.reducer,
    [BlogSlice.reducerPath]: BlogSlice.reducer,
    [TourTypeSlice.reducerPath]: TourTypeSlice.reducer,
    [BlogTypeSlice.reducerPath]: BlogTypeSlice.reducer,
    [ImageTypeSlice.reducerPath]: ImageTypeSlice.reducer,
    [BlogSectionSlice.reducerPath]: BlogSectionSlice.reducer,

    [SocialSlice.reducerPath]: SocialSlice.reducer,
 
    [FooterSlice.reducerPath]: FooterSlice.reducer,
    [PackageFeatureSlice.reducerPath]: PackageFeatureSlice.reducer,
    [ExtraFeatureSlice.reducerPath]: ExtraFeatureSlice.reducer,
    [PackagePolicySlice.reducerPath]: PackagePolicySlice.reducer,
    [ExclusionInclusionSlice.reducerPath]: ExclusionInclusionSlice.reducer,
 
 
  },
  middleware: (getDefaultMiddleware) =>
    
    getDefaultMiddleware().concat(
      HomeSliderSlice.middleware,
      PackageSlice.middleware,
      SectionSlice.middleware,
      ExperienceSlice.middleware,

      StorySlice.middleware,

      experienceDetailsSlice.middleware,
      packageSectionApi.middleware,

      LifeStyleSlice.middleware,
      ExploreSlice.middleware,
      ItinerarySlice.middleware,
     
TestimonialSlice.middleware,

GallerySlice.middleware,
BlogSlice.middleware,
TourTypeSlice.middleware,
BlogTypeSlice.middleware,
ImageTypeSlice.middleware,
BlogSectionSlice.middleware,
SocialSlice.middleware,
FooterSlice.middleware,

PackageFeatureSlice.middleware,
ExtraFeatureSlice.middleware,
PackagePolicySlice.middleware,
ExclusionInclusionSlice.middleware,
    ),
})
 
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch;
  export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store
 
 