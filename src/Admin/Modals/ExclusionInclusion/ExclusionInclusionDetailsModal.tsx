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
  type ExclusionDetailsResponseDTO,
} from "../../../Query/Slice/ExclusionInclusion/ExclusionInclusionSlice";

interface InclusionDetail {
  text: string;
  subtext: string;
}

interface InclusionDetailsFormProps {
  onClose: () => void;
  onSucess?: () => void;

  inclusionId: number;
  isInclusion: boolean;
  item?: ExclusionDetailsResponseDTO;
}

export const InclusionDetailsForm = ({
  onClose,
  inclusionId,
  isInclusion,
  item,
  onSucess,
}: InclusionDetailsFormProps) => {
  const isUpdate = !!item;
  const label = isInclusion ? "Inclusion" : "Exclusion";

  const { handleToast } = useToaster();
  const [addDetails, { isLoading: isAdding }] = useAddDetailsMutation();
  const [updateDetails, { isLoading: isUpdating }] = useUpdateDetailsMutation();
  const isLoading = isAdding || isUpdating;

  // For update — single row (UpdateInclusionDetails has no list)
  const [updateText,    setUpdateText]    = useState(item?.text    ?? "");
  const [updateSubtext, setUpdateSubtext] = useState(item?.subtext ?? "");

  // For add — dynamic list of rows (AddIncluisonDetailsWithId.Inclusions)
  const [rows, setRows] = useState<InclusionDetail[]>([{ text: "", subtext: "" }]);

  const handleRowChange = (index: number, field: keyof InclusionDetail, value: string) => {
    setRows((prev) => prev.map((row, i) => i === index ? { ...row, [field]: value } : row));
  };

  const addRow = () => {
    setRows((prev) => [...prev, { text: "", subtext: "" }]);
  };

  const removeRow = (index: number) => {
    if (rows.length === 1) return; // keep at least 1
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();

      if (isUpdate) {
        // UpdateInclusionDetails — single item
        if (!updateText.trim()) {
          return handleToast("error", "Text is required");
        }

        formData.append("Id",          item.id.toString());
        formData.append("text",        updateText);
        formData.append("subtext",     updateSubtext);
        formData.append("isInclusion", isInclusion.toString());

        const result = await updateDetails(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || `${label} detail updated successfully`);
          onSucess?.();
          onClose();
        } else {
          handleToast("error", result.message || `Failed to update ${label} detail`);
        }
      } else {
        // AddIncluisonDetailsWithId — list of rows
        const hasEmpty = rows.some((r) => !r.text.trim());
        if (hasEmpty) {
          return handleToast("error", "All detail rows must have a text value");
        }

        formData.append("InclusionId",  inclusionId.toString());
        formData.append("isInclusion",  isInclusion.toString());

        rows.forEach((row, i) => {
          formData.append(`Inclusions[${i}].text`,    row.text);
          formData.append(`Inclusions[${i}].subtext`, row.subtext);
        });

        const result = await addDetails(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || `${label} detail added successfully`);
         
          onSucess?.();
          onClose();
        } else {
          handleToast("error", result.message || `Failed to add ${label} detail`);
        }
      }
    } catch (error: any) {
      if (error?.data?.message) return handleToast("error", error.data.message);
      if (error?.data?.errors) {
        const firstError = Object.values(error.data.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) return handleToast("error", firstError[0]);
      }
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the ${label} detail`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? `Update ${label} Detail` : `Add ${label} Details`}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">

        {isUpdate ? (
          // ── Single row for update ──────────────────────────────
          <>
            <Input
              label="Text"
              type="text"
              name="text"
              defaultValue={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
              placeholder={`Enter ${label.toLowerCase()} detail heading`}
              required
            />
            <TextArea
              name="subtext"
              onChange={(e) => setUpdateSubtext(e.target.value)}
              type="normal"
              defaultValue={updateSubtext}
              placeholder={`Enter ${label.toLowerCase()} detail description`}
            />
          </>
        ) : (
          // ── Dynamic rows for add ───────────────────────────────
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
                  position: "relative",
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
                  placeholder={`Enter ${label.toLowerCase()} detail heading`}
                  required
                />
                <TextArea
                  name={`subtext-${index}`}
                  onChange={(e) => handleRowChange(index, "subtext", e.target.value)}
                  type="normal"
                  defaultValue={row.subtext}
                  placeholder={`Enter ${label.toLowerCase()} detail description`}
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
              : isUpdate ? `Update ${label} Detail` : `Add ${label} Details`
          }
          onClick={handleSubmit}
          key="inclusion-details-submit"
          bgColor="green"
        />

      </Modelitem>
    </ModalLayout>
  );
};