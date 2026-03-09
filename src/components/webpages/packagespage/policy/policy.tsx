  "use client"
  import { useState, useRef, useEffect } from "react"
  import "./policy.css"
  import greenTick from "../../../../assets/icon/right-aarrow.png"
  import {
    packageSectionApi,
    type PackageSectionById,
    type PackagePolicyDTO,
    type PackagePolicyDetailDTO,
  } from "../../../../Query/Slice/PackageSection/PackageSectionSlice"
  import { ImageURL } from "../../../../Query/Url/baseURL"
  import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
  import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
  import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton"
  import { PackageSectionForm } from "../../../../Admin/Modals/PackageSection/PackageSectionModal"
  import { PackagePolicyForm } from "../../../../Admin/Modals/Policy/PolicyModal"
  import { PackagePolicyDetailsForm } from "../../../../Admin/Modals/Policy/PolicyDetailsModal"
  import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster"
  import {
    useRemoveMutation,
    useRemoveDetailsMutation,
    type PolicyDetailsResponseDTO,
    type PolicyUpdateDTO,
  } from "../../../../Query/Slice/PackagePolicy/PackagePolicySlice"
  import { useDispatch } from "react-redux"

  interface Prop {
    PolicyData: PackageSectionById
    packageId: number
  }

  export const PolicySection = ({ PolicyData, packageId }: Prop) => {
    const [isVisibleHeader, setIsVisibleHeader] = useState(false)
    const [isVisiblePrice,  setIsVisiblePrice]  = useState(false)
    const [isVisibleTerms,  setIsVisibleTerms]  = useState(false)

    const [showSectionEditModal,    setShowSectionEditModal]    = useState(false)
    const [showAddPolicyModal,      setShowAddPolicyModal]      = useState(false)
    const [editingPolicy,           setEditingPolicy]           = useState<PolicyUpdateDTO | null>(null)
    const [addingDetailForPolicyId, setAddingDetailForPolicyId] = useState<number | null>(null)
    const [editingDetail,           setEditingDetail]           = useState<PolicyDetailsResponseDTO | null>(null)

    const headerRef = useRef<HTMLDivElement>(null)
    const priceRef  = useRef<HTMLDivElement>(null)
    const termsRef  = useRef<HTMLDivElement>(null)

    const { handleToast } = useToaster()
    const dispatch = useDispatch()

    const [removePolicy]  = useRemoveMutation()
    const [removeDetails] = useRemoveDetailsMutation()

    const refetchSection = () => {
      dispatch(
        packageSectionApi.util.invalidateTags([
          { type: "PackageSectionDetail", id: PolicyData.id! }
        ])
      )
    }

    useEffect(() => {
      const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) setIsVisibleHeader(true)
      }, { threshold: 0.3 })
      if (headerRef.current) obs.observe(headerRef.current)
      return () => obs.disconnect()
    }, [])

    useEffect(() => {
      const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) setIsVisiblePrice(true)
      }, { threshold: 0.3 })
      if (priceRef.current) obs.observe(priceRef.current)
      return () => obs.disconnect()
    }, [])

    useEffect(() => {
      const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) setIsVisibleTerms(true)
      }, { threshold: 0.3 })
      if (termsRef.current) obs.observe(termsRef.current)
      return () => obs.disconnect()
    }, [])

    // ── Delete handlers ──────────────────────────────────────────────────────────

    const handleDeletePolicy = async (id: number) => {
      try {
        const result = await removePolicy(id).unwrap()
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Policy deleted successfully")
          refetchSection()
        } else {
          handleToast("error", result.message || "Failed to delete policy")
        }
      } catch (error: any) {
        handleToast("error", error?.data?.message || "An error occurred while deleting")
      }
    }

    const handleDeleteDetail = async (id: number) => {
      try {
        const result = await removeDetails(id).unwrap()
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Policy detail deleted successfully")
          refetchSection()
        } else {
          handleToast("error", result.message || "Failed to delete policy detail")
        }
      } catch (error: any) {
        handleToast("error", error?.data?.message || "An error occurred while deleting")
      }
    }

    // ── DTO mappers ──────────────────────────────────────────────────────────────

    const toEditingPolicy = (item: PackagePolicyDTO): PolicyUpdateDTO => ({
      id:      item.id      ?? 0,
      text:    item.text    ?? "",
      subtext: item.subtext ?? "",
      Image:   item.image   ?? "",
    })

    const toEditingDetail = (detail: PackagePolicyDetailDTO): PolicyDetailsResponseDTO => ({
      PackageDetailsId:      detail.packageDetailsId ?? 0,
      PackageDetails:        detail.packageDetails        ?? "",
      PackageDetailsSubtext: detail.packageDetailsSubtext ?? "",
    })

    // ── Data — join details to headers by policyId ───────────────────────────────

    const allDetails: PackagePolicyDetailDTO[] = PolicyData.policy?.details ?? []

    const policiesWithDetails: PackagePolicyDTO[] = (PolicyData.policy?.headers ?? []).filter(
      (header) => allDetails.some((d) => Number(d.policyId) === Number(header.id))
    )

    const policiesWithoutDetails: PackagePolicyDTO[] = (PolicyData.policy?.headers ?? []).filter(
      (header) => !allDetails.some((d) => Number(d.policyId) === Number(header.id))
    )

    return (
      <>
        <section className="PS1-section">
          <div className="PS1-container">

            {/* ── Section header ── */}
            <div
              ref={headerRef}
              className={`PS1-header ${isVisibleHeader ? "PS1-visible" : ""}`}
              style={{ position: "relative" }}
            >
              <h2 className="PS1-title">{PolicyData.text}</h2>
              <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0 }}>
                <UpdateButton onClick={() => setShowSectionEditModal(true)} />
              </div>
            </div>

            {/* ── Add policy button ── */}
            <div className="L-admin-controls" style={{ marginBottom: "1rem" }}>
              <Crudbutton onClick={() => setShowAddPolicyModal(true)} />
            </div>

            {/* ── Policies WITH details (alternating layout) ── */}
            {policiesWithDetails.map((item: PackagePolicyDTO, index: number) => {
              const isEven     = index % 2 === 0
              const itemDetails = allDetails.filter(
                (d) => Number(d.policyId) === Number(item.id)
              )

              return (
                <div
                  ref={isEven ? priceRef : undefined}
                  key={item.id ?? `policy-${index}`}
                  className={`PS1-price-section ${isVisiblePrice ? "PS1-visible" : ""}`}
                  style={{ position: "relative" }}
                >
                  {/* Policy-level controls */}
                  <div
                    className="L-admin-controls PS1-policy-controls"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <UpdateButton onClick={() => setEditingPolicy(toEditingPolicy(item))} />
                    <Deletebutton onClick={() => handleDeletePolicy(item.id ?? 0)} />
                  </div>

        
                  <div className={`PS1-content-wrapper ${isEven ? "PS1-reverse" : ""}`}>

                    <div className="PS1-text-content">
                      <h3 className="PS1-section-title">{item.text}</h3>

                      <div className="PS1-list">
                        {itemDetails.map((detail: PackagePolicyDetailDTO, i: number) => (
                          <div
                            key={detail.packageDetailsId ?? `detail-${i}`}
                            className={`PS1-list-item PS1-item-price-${i}`}
                            style={{ position: "relative" }}
                          >
                            {/* Detail-level controls */}
                            <div
                              className="L-admin-controls PS1-detail-controls"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <UpdateButton onClick={() => setEditingDetail(toEditingDetail(detail))} />
                              <Deletebutton onClick={() => handleDeleteDetail(detail.packageDetailsId ?? 0)} />
                            </div>

                            <div className="PS1-check-icon">
                              <img src={greenTick} alt="Included" />
                            </div>
                            <div className="PS1-list-content">
                              <span className="PS1-list-title">{detail.packageDetails}</span>
                              <span className="PS1-list-description">{detail.packageDetailsSubtext}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add detail button */}
                      <div className="L-admin-controls" style={{ marginTop: "0.5rem" }}>
                        <Crudbutton onClick={() => setAddingDetailForPolicyId(item.id ?? 0)} />
                      </div>
                    </div>

                    <div className="PS1-image-container">
                      {item.image && (
                        <img
                          src={`${ImageURL}/${item.image}`}
                          alt="Policy visual"
                          className="PS1-image"
                        />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* ── Policies WITHOUT details (terms style) ── */}
            {policiesWithoutDetails.map((item: PackagePolicyDTO, index: number) => (
              <div
                ref={index === 0 ? termsRef : undefined}
                key={item.id ?? `term-${index}`}
                className={`PS1-terms-section ${isVisibleTerms ? "PS1-visible" : ""}`}
                style={{ position: "relative" }}
              >
                {/* Policy-level controls */}
                <div
                  className="L-admin-controls PS1-policy-controls"
                  onClick={(e) => e.stopPropagation()}
                >
                  <UpdateButton onClick={() => setEditingPolicy(toEditingPolicy(item))} />
                  <Deletebutton onClick={() => handleDeletePolicy(item.id ?? 0)} />
                </div>

                <h3 className="PS1-section-title">{item.text}</h3>
                {/* {item.subtext && <p className="PS1-terms-text">{item.subtext}</p>} */}

                {/* Add detail button */}
                <div className="L-admin-controls" style={{ marginTop: "0.5rem" }}>
                  <Crudbutton onClick={() => setAddingDetailForPolicyId(item.id ?? 0)} />
                </div>
              </div>
            ))}

          </div>
        </section>

        {/* ── Modals ── */}

        {showSectionEditModal && (
          <PackageSectionForm
            packageId={packageId}
            item={PolicyData}
            onClose={() => setShowSectionEditModal(false)}
          />
        )}

        {showAddPolicyModal && (
          <PackagePolicyForm
            packageId={packageId}
            onClose={() => setShowAddPolicyModal(false)}
            onSuccess={refetchSection}
          />
        )}

        {editingPolicy && (
          <PackagePolicyForm
            packageId={packageId}
            item={editingPolicy}
            onClose={() => setEditingPolicy(null)}
            onSuccess={refetchSection}
          />
        )}

        {addingDetailForPolicyId !== null && (
          <PackagePolicyDetailsForm
            policyId={addingDetailForPolicyId}
            onClose={() => setAddingDetailForPolicyId(null)}
            onSuccess={refetchSection}
          />
        )}

        {editingDetail && (
          <PackagePolicyDetailsForm
            policyId={0}
            item={editingDetail}
            onClose={() => setEditingDetail(null)}
            onSuccess={refetchSection}
          />
        )}
      </>
    )
  }