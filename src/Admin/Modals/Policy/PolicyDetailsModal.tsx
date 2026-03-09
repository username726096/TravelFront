import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import { Deletebutton } from "../../AdminComponents/Buttons/Deletebutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddDetailsMutation,
  useUpdateDetailsMutation,
  type PolicyDetailsResponseDTO,
} from "../../../Query/Slice/PackagePolicy/PackagePolicySlice";

interface PackagePolicyDetailsFormProps {
  onClose: () => void;
  policyId: number;
  item?: PolicyDetailsResponseDTO;
  onSuccess?: () => void;
}

export const PackagePolicyDetailsForm = ({
  onClose,
  policyId,
  item,
  onSuccess,
}: PackagePolicyDetailsFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addDetails,    { isLoading: isAdding   }] = useAddDetailsMutation();
  const [updateDetails, { isLoading: isUpdating }] = useUpdateDetailsMutation();
  const isLoading = isAdding || isUpdating;

  // ── Update — single row (UpdatePoliciesDetailsDTO) ───────────────────────
  const [updateText,    setUpdateText]    = useState(item?.PackageDetails        ?? "");
  const [updateSubtext, setUpdateSubtext] = useState(item?.PackageDetailsSubtext ?? "");

  // ── Add — dynamic rows (CreatePackageDetailsWithDTOId) ───────────────────
  const [rows, setRows] = useState<{ text: string; subtext: string }[]>([
    { text: "", subtext: "" },
  ]);

  const handleRowChange = (index: number, field: "text" | "subtext", value: string) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addRow = () => setRows((prev) => [...prev, { text: "", subtext: "" }]);

  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();

      if (isUpdate) {
        // ── Maps to UpdatePoliciesDetailsDTO ────────────────────────────
        if (!updateText.trim()) {
          return handleToast("error", "Text is required");
        }

        formData.append("Id",      item.PackageDetailsId.toString()); // UpdatePoliciesDetailsDTO.Id
        formData.append("text",    updateText);                        // UpdatePoliciesDetailsDTO.text
        formData.append("subtext", updateSubtext);                     // UpdatePoliciesDetailsDTO.subtext

        const result = await updateDetails(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Policy detail updated successfully");
          onSuccess?.();
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update policy detail");
        }
      } else {
        // ── Maps to CreatePackageDetailsWithDTOId ────────────────────────
        const hasEmpty = rows.some((r) => !r.text.trim());
        if (hasEmpty) {
          return handleToast("error", "All detail rows must have a text value");
        }

        formData.append("PolicyId", policyId.toString()); // CreatePackageDetailsWithDTOId.PolicyId

        rows.forEach((row, i) => {
          formData.append(`Policies[${i}].text`,    row.text);    // CreatePackageDetailsWithDTOId.Policies[i].text
          formData.append(`Policies[${i}].subtext`, row.subtext); // CreatePackageDetailsWithDTOId.Policies[i].subtext
        });

        const result = await addDetails(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Policy detail added successfully");
          onSuccess?.();
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add policy detail");
        }
      }
    } catch (error: any) {
      if (error?.data?.message) return handleToast("error", error.data.message);
      if (error?.data?.errors) {
        const firstError = Object.values(error.data.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) {
          return handleToast("error", firstError[0]);
        }
      }
      handleToast(
        "error",
        `An error occurred while ${isUpdate ? "updating" : "adding"} the policy detail`
      );
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Policy Detail" : "Add Policy Details"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">

        {isUpdate ? (
          // ── Single row for update ────────────────────────────────────────
          <>
            <Input
              label="Text"
              type="text"
              name="text"
              defaultValue={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
              placeholder="Enter policy detail heading"
              required
            />
            <TextArea
              name="subtext"
              onChange={(e) => setUpdateSubtext(e.target.value)}
              type="normal"
              defaultValue={updateSubtext}
              placeholder="Enter policy detail description"
            />
          </>
        ) : (
          // ── Dynamic rows for add ─────────────────────────────────────────
          <>
            {rows.map((row, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                  padding: "0.75rem",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  background: "#f9fafb",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>
                    Detail #{index + 1}
                  </span>
                  {rows.length > 1 && (
                    <div className="L-admin-controls">
                      <Deletebutton onClick={() => removeRow(index)} />
                    </div>
                  )}
                </div>

                <Input
                  label="Text"
                  type="text"
                  name={`text-${index}`}
                  defaultValue={row.text}
                  onChange={(e) => handleRowChange(index, "text", e.target.value)}
                  placeholder="Enter policy detail heading"
                  required
                />
                <TextArea
                  name={`subtext-${index}`}
                  onChange={(e) => handleRowChange(index, "subtext", e.target.value)}
                  type="normal"
                  defaultValue={row.subtext}
                  placeholder="Enter policy detail description"
                />
              </div>
            ))}

            <Crudbutton
              Title="+ Add Another Detail"
              onClick={addRow}
              bgColor="gray"
            />
          </>
        )}

        <Crudbutton
          Title={
            isLoading
              ? isUpdate ? "Updating..." : "Adding..."
              : isUpdate ? "Update Policy Detail" : "Add Policy Details"
          }
          onClick={handleSubmit}
          key="policy-details-submit"
          bgColor="green"
        />

      </Modelitem>
    </ModalLayout>
  );
};