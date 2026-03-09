"use client";

import { useEffect, useMemo, type JSX } from "react";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";

import {
  useGetPackageByIdQuery,
} from "../../../Query/Slice/Package/PackageSlice";

import {
  useGetPackageSectionByIdQuery,
  type PackageSectionById,
} from "../../../Query/Slice/PackageSection/PackageSectionSlice";

import { setSelectedPackage } from "../../../Query/Slice/Package/Package";

import { DetailHero } from "../../../components/webpages/packagespage/detailpage/detailpage";
import { PackageDetailsSection } from "../../../components/webpages/packagespage/PackageDetails/PackageDetails";
import { TourDetailsSection } from "../../../components/webpages/packagespage/highlightpage/highlight";
import { Itinerary } from "../../../components/webpages/packagespage/itinerary/itinerary";
import { TourInclusionsExclusions } from "../../../components/webpages/packagespage/tour/tour";
import { PokharaPlaces } from "../../../components/webpages/packagespage/places/places";
import { PolicySection } from "../../../components/webpages/packagespage/policy/policy";
import { AdventureCTASection } from "../../../components/webpages/packagespage/adventure/adventure";
import { SimilarOthersSection } from "../../../components/webpages/packagespage/other/other";

import { SectionHome } from "../../SectionHome/SectionHome";
import Errorpage from "../../Error/Error";

import "./detialspage.css";


export const Details = () => {
  const { id } = useParams<{ id: string }>();
  const packageId = Number(id);
  const dispatch = useDispatch();

  const isValidId = !!packageId && !isNaN(packageId);

  const {
    data: packageData,
    isLoading: packageLoading,
    isError: packageError,
  } = useGetPackageByIdQuery(packageId, { skip: !isValidId });

  const sectionIds = useMemo(
    () =>
     (packageData?.sectionIds ?? []).map(Number),
    [packageData]
  );

  console.log(sectionIds)
  const MAX_SECTIONS = 10;

  const sectionQueries = Array(MAX_SECTIONS)
    .fill(null)
    .map((_, index) => {
      const sectionId = sectionIds[index];
      return useGetPackageSectionByIdQuery(sectionId ?? 0, {
        skip: !isValidId || sectionId == null || isNaN(sectionId),
      });
    });

  const loadedSections = useMemo(() => {
    return sectionQueries
      .map((q) => q.data)
      .filter((s): s is PackageSectionById => !!s);
  }, [sectionQueries]);

  useEffect(() => {
    if (packageData) {
      dispatch(setSelectedPackage(packageData));
    }
  }, [packageData, dispatch]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  if (!isValidId || packageError) {
    return (
      <div className="safari-error">
        <Errorpage />
      </div>
    );
  }

  if (packageLoading) {
    return <div className="loading">Loading package details...</div>;
  }

  const sectionMap: Record<
    string,
    (section: PackageSectionById) => JSX.Element | null
  > = {
    Feature: (section) => (
      <TourDetailsSection
        highlightsData={section}
        packageId={packageId}
      />
    ),

    Itinerary: (section) => (
      <Itinerary ItineraryData={section}  
        packageId={packageId}
      />
    ),

    "Inclusion & Exclusion": (section) => (
      <TourInclusionsExclusions
        InclusionData={section}
        packageId={packageId}

      />
    ),

    Extra: (section) => (
      <PokharaPlaces ExtraData={section} 
        packageId={packageId}
      />
    ),

    Policy: (section) => (
      <PolicySection PolicyData={section} 
        packageId={packageId}
      />
    ),
  };

  const sortedSections = [...loadedSections].sort(
    (a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)
  );

  return (
    <div className="detials-container">
      <section className="detials-section">
        <DetailHero />
        <PackageDetailsSection />
      </section>

      {sortedSections.map((section) => {
        const Renderer = sectionMap[section.name ?? ""];

        return (
          <section
            key={section.id}
            id={
              section.name
                ? section.name.replace(/\s+/g, "-").toLowerCase()
                : `section-${section.id}`
            }
            className="detials-section"
          >
            {Renderer ? (
              Renderer(section)
            ) : (
              <SectionHome
                id={section.id ?? 0}
                text={section.text || section.name || "Section"}
                image={section.image ?? undefined}
              />
            )}
          </section>
        );
      })}

      <section className="detials-section">
        <AdventureCTASection />
        <SimilarOthersSection />
      </section>
    </div>
  );
};
