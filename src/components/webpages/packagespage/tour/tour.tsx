"use client";
import { useState, useRef, useEffect } from "react";
import "./tour.css";
import greenTick from "../../../../assets/icon/right-aarrow.png";
import {
  packageSectionApi,
  type PackageSectionById,
} from "../../../../Query/Slice/PackageSection/PackageSectionSlice";
import { ImageURL } from "../../../../Query/Url/baseURL";
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton";
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton";
import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton";
import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster";
import {
  useRemoveMutation,
  useRemoveDetailsMutation,
  type InclusionResponseUpdateDTO,
  type ExclusionDetailsResponseDTO,
} from "../../../../Query/Slice/ExclusionInclusion/ExclusionInclusionSlice";
import { InclusionForm } from "../../../../Admin/Modals/ExclusionInclusion/ExclusionInclusionModal";
import { InclusionDetailsForm } from "../../../../Admin/Modals/ExclusionInclusion/ExclusionInclusionDetailsModal";
import { PackageSectionForm } from "../../../../Admin/Modals/PackageSection/PackageSectionModal";
import { useDispatch } from "react-redux";

interface Prop {
  InclusionData: PackageSectionById;
  packageId: number;
}

export const TourInclusionsExclusions = ({
  InclusionData,
  packageId,
}: Prop) => {
  const [isVisibleInclusions, setIsVisibleInclusions] = useState(false);
  const [isVisibleExclusions, setIsVisibleExclusions] = useState(false);

  const [showSectionEditModal, setShowSectionEditModal] = useState(false);

  const [showAddInclusion, setShowAddInclusion] = useState(false);
  const [editingInclusion, setEditingInclusion] =
    useState<InclusionResponseUpdateDTO | null>(null);
  const [showAddInclusionDetail, setShowAddInclusionDetail] = useState(false);
  const [editingInclusionDetail, setEditingInclusionDetail] =
    useState<ExclusionDetailsResponseDTO | null>(null);

  const [showAddExclusion, setShowAddExclusion] = useState(false);
  const [editingExclusion, setEditingExclusion] =
    useState<InclusionResponseUpdateDTO | null>(null);
  const [showAddExclusionDetail, setShowAddExclusionDetail] = useState(false);
  const [editingExclusionDetail, setEditingExclusionDetail] =
    useState<ExclusionDetailsResponseDTO | null>(null);

  const inclusionsRef = useRef<HTMLDivElement>(null);
  const exclusionsRef = useRef<HTMLDivElement>(null);

  const { handleToast } = useToaster();
  const [remove] = useRemoveMutation();
  const [removeDetails] = useRemoveDetailsMutation();

  const dispatch = useDispatch();

  const refetchSection = () => {
    dispatch(
      packageSectionApi.util.invalidateTags([
        { type: "PackageSectionDetail", id: InclusionData.id! },
      ]),
    );
  };
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisibleInclusions(true);
      },
      { threshold: 0.3 },
    );
    if (inclusionsRef.current) observer.observe(inclusionsRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisibleExclusions(true);
      },
      { threshold: 0.3 },
    );
    if (exclusionsRef.current) observer.observe(exclusionsRef.current);
    return () => observer.disconnect();
  }, []);
  
      useEffect(() => {
    
    refetchSection();
      
    }, [showAddExclusion,showAddExclusionDetail])
  

  const inclusionExclusion = InclusionData.inclusionExclusion;
  const inclusion = inclusionExclusion?.inclusions?.[0];
  const exclusion = inclusionExclusion?.exclusions?.[0];
  const inclusionDetails = inclusionExclusion?.inclusionDetails ?? [];
  const exclusionDetails = inclusionExclusion?.exclusionDetails ?? [];
  const inclusionId = inclusion?.id;
  const exclusionId = exclusion?.id;

  const handleDeleteInclusion = async (id: number) => {
    try {
      const result = await remove({ id, isInclusion: true }).unwrap();
      if (result.statusCode === 200) {
        refetchSection();

        handleToast("success", result.message || "Deleted successfully");
      } else {
        handleToast("error", result.message || "Failed to delete");
      }
    } catch (error: any) {
      handleToast(
        "error",
        error?.data?.message || "An error occurred while deleting",
      );
    }
  };

  const handleDeleteExclusion = async (id: number) => {
    try {
      const result = await remove({ id, isInclusion: false }).unwrap();
      if (result.statusCode === 200) {
        refetchSection();

        handleToast("success", result.message || "Deleted successfully");
      } else {
        handleToast("error", result.message || "Failed to delete");
      }
    } catch (error: any) {
      handleToast(
        "error",
        error?.data?.message || "An error occurred while deleting",
      );
    }
  };

  const handleDeleteInclusionDetail = async (id: number) => {
    try {
      const result = await removeDetails({ id, isInclusion: true }).unwrap();
      if (result.statusCode === 200) {
        refetchSection();

        handleToast("success", result.message || "Detail deleted successfully");
      } else {
        handleToast("error", result.message || "Failed to delete detail");
      }
    } catch (error: any) {
      handleToast(
        "error",
        error?.data?.message || "An error occurred while deleting",
      );
    }
  };

  const handleDeleteExclusionDetail = async (id: number) => {
    try {
      const result = await removeDetails({ id, isInclusion: false }).unwrap();
      if (result.statusCode === 200) {
        refetchSection();

        handleToast("success", result.message || "Detail deleted successfully");
      } else {
        handleToast("error", result.message || "Failed to delete detail");
      }
    } catch (error: any) {
      handleToast(
        "error",
        error?.data?.message || "An error occurred while deleting",
      );
    }
  };

  return (
    <>
      <section className="TIE-section">
        <div className="TIE-container">
          <div className="TIE-header">
            <h2 className="TIE-title">{InclusionData.text}</h2>
            <div
              className="L-admin-controls"
              onClick={(e) => e.stopPropagation()}
            >
              <UpdateButton onClick={() => setShowSectionEditModal(true)} />
            </div>
          </div>

          <div
            ref={inclusionsRef}
            className={`TIE-inclusions-section ${isVisibleInclusions ? "TIE-visible" : ""}`}
          >
            <div className="TIE-content-wrapper">
              <div className="TIE-text-content">
                <div className="TIE-section-title-row">
                  <div
                    className="L-admin-controls"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {inclusion && (
                      <UpdateButton
                        onClick={() =>
                          setEditingInclusion({
                            id: inclusion.id,
                            Title: inclusion.title ?? "",
                            Image: inclusion.image ?? "",
                          })
                        }
                      />
                    )}
                    <Crudbutton onClick={() => setShowAddInclusion(true)} />
                    {inclusion && (
                      <Deletebutton
                        onClick={() => handleDeleteInclusion(inclusion.id)}
                      />
                    )}
                  </div>
                  <h3 className="TIE-section-title">{inclusion?.title}</h3>
                </div>

                <div className="TIE-list">
                  {inclusionId && (
                    <div className="TIE-list-add-row">
                      <div className="L-admin-controls">
                        <Crudbutton
                          onClick={() => setShowAddInclusionDetail(true)}
                        />
                      </div>
                    </div>
                  )}
                  {inclusionDetails.map((item, index) => (
                    <div
                      key={item.id ?? index}
                      className="TIE-list-item"
                      style={{ position: "relative" }}
                    >
                      <div className="TIE-check-icon">
                        <img src={greenTick} alt="Included" />
                      </div>
                      <p className="TIE-list-text">{item.text}</p>
                      <div
                        className="L-admin-controls TIE-detail-controls"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <UpdateButton
                          onClick={() =>
                            setEditingInclusionDetail(
                              item as ExclusionDetailsResponseDTO,
                            )
                          }
                        />
                        <Deletebutton
                          onClick={() =>
                            handleDeleteInclusionDetail(
                              (item as ExclusionDetailsResponseDTO).id,
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="TIE-image-container">
                <img
                  src={inclusion?.image ? `${ImageURL}/${inclusion.image}` : ""}
                  alt="Inclusions"
                  className="TIE-image"
                />
              </div>
            </div>
          </div>

          <div
            ref={exclusionsRef}
            className={`TIE-exclusions-section ${isVisibleExclusions ? "TIE-visible" : ""}`}
          >
            <div className="TIE-content-wrapper TIE-reverse">
              <div className="TIE-image-container">
                <img
                  src={exclusion?.image ? `${ImageURL}/${exclusion.image}` : ""}
                  alt="Exclusions"
                  className="TIE-image"
                />
              </div>

              <div className="TIE-text-content-1">
                <div className="TIE-section-title-row">
                            <div
                    className="L-admin-controls"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {exclusion && (
                      <UpdateButton
                        onClick={() =>
                          setEditingExclusion({
                            id: exclusion.id,
                            Title: exclusion.title ?? "",
                            Image: exclusion.image ?? "",
                          })
                        }
                      />
                    )}
                    <Crudbutton onClick={() => setShowAddExclusion(true)} />
                    {exclusion && (
                      <Deletebutton
                        onClick={() => handleDeleteExclusion(exclusion.id)}
                      />
                    )}
                  </div>
                  <h3 className="TIE-section-title">{exclusion?.title}</h3>
        
                </div>

                <div className="TIE-list">
                  {exclusionId && (
                    <div className="TIE-list-add-row">
                      <div className="L-admin-controls">
                        <Crudbutton
                          onClick={() => setShowAddExclusionDetail(true)}
                        />
                      </div>
                    </div>
                  )}
                  {exclusionDetails.map((item, index) => (
                    <div
                      key={item.id ?? index}
                      className="TIE-list-item"
                      style={{ position: "relative" }}
                    >
                      <div className="TIE-check-icon">
                        <img src={greenTick} alt="Excluded" />
                      </div>
                      <p className="TIE-list-text">{item.text}</p>
                      <div
                        className="L-admin-controls TIE-detail-controls"
                        style={{position:"absolute",left:"0",top:"1rem"}}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <UpdateButton
                          onClick={() =>
                            setEditingExclusionDetail(
                              item as ExclusionDetailsResponseDTO,
                            )
                          }
                        />
                        <Deletebutton
                          onClick={() =>
                            handleDeleteExclusionDetail(
                              (item as ExclusionDetailsResponseDTO).id,
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showSectionEditModal && (
        <PackageSectionForm
          packageId={packageId}
          item={InclusionData}
          onClose={() => setShowSectionEditModal(false)}
        />
      )}

      {showAddInclusion && (
        <InclusionForm
          onSucess={refetchSection}
          packageId={packageId}
          isInclusion={true}
          onClose={() => setShowAddInclusion(false)}
        />
      )}
      {editingInclusion && (
        <InclusionForm
          onSucess={refetchSection}
          packageId={packageId}
          isInclusion={true}
          item={editingInclusion}
          onClose={() => setEditingInclusion(null)}
        />
      )}
      {showAddInclusionDetail && inclusionId && (
        <InclusionDetailsForm
          onSucess={refetchSection}
          inclusionId={inclusionId}
          isInclusion={true}
          onClose={() => setShowAddInclusionDetail(false)}
        />
      )}
      {editingInclusionDetail && (
        <InclusionDetailsForm
          onSucess={refetchSection}
          inclusionId={editingInclusionDetail.id}
          isInclusion={true}
          item={editingInclusionDetail}
          onClose={() => setEditingInclusionDetail(null)}
        />
      )}

      {showAddExclusion && (
        <InclusionForm
          onSucess={refetchSection}
          packageId={packageId}
          isInclusion={false}
          onClose={() => setShowAddExclusion(false)}
        />
      )}
      {editingExclusion && (
        <InclusionForm
          onSucess={refetchSection}
          packageId={packageId}
          isInclusion={false}
          item={editingExclusion}
          onClose={() => setEditingExclusion(null)}
        />
      )}
      {showAddExclusionDetail && exclusionId && (
        <InclusionDetailsForm
          onSucess={refetchSection}
          inclusionId={exclusionId}
          isInclusion={false}
          onClose={() => setShowAddExclusionDetail(false)}
        />
      )}
      {editingExclusionDetail && (
        <InclusionDetailsForm
          onSucess={refetchSection}
          inclusionId={editingExclusionDetail.id}
          isInclusion={false}
          item={editingExclusionDetail}
          onClose={() => setEditingExclusionDetail(null)}
        />
      )}
    </>
  );
};
