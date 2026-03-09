import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import { Deletebutton } from "../../AdminComponents/Buttons/Deletebutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddMutation,
  useUpdateMutation,
  type InclusionResponseUpdateDTO,
} from "../../../Query/Slice/ExclusionInclusion/ExclusionInclusionSlice";

interface InclusionDetail {
  text: string;
  subtext: string;
}

interface InclusionFormProps {
  onClose: () => void;
  packageId: number;
  isInclusion: boolean;
  item?: InclusionResponseUpdateDTO;
  onSucess?: () => void;
}

export const InclusionForm = ({ onClose, packageId, isInclusion, item, onSucess }: InclusionFormProps) => {
  const isUpdate = !!item;
  const label = isInclusion ? "Inclusion" : "Exclusion";

  const { handleToast } = useToaster();
  const [add, { isLoading: isAdding }] = useAddMutation();
  const [update, { isLoading: isUpdating }] = useUpdateMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  // Update — single title field via useForm
  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      title: item?.Title ?? "",
    },
  });

  // Add — dynamic detail rows
  const [rows, setRows] = useState<InclusionDetail[]>([{ text: "", subtext: "" }]);

  const handleRowChange = (index: number, field: keyof InclusionDetail, value: string) => {
    setRows((prev) => prev.map((row, i) => i === index ? { ...row, [field]: value } : row));
  };

  const addRow = () => setRows((prev) => [...prev, { text: "", subtext: "" }]);

  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    try {
      if (image && image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("title", states.title);
      formData.append("isInclusion", isInclusion.toString());
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("Id", item.id.toString());

        const result = await update(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || `${label} updated successfully`);
          onSucess?.();
          onClose();
        } else {
          handleToast("error", result.message || `Failed to update ${label}`);
        }
      } else {
        // Validate rows
        const hasEmpty = rows.some((r) => !r.text.trim());
        if (hasEmpty) {
          return handleToast("error", "All detail rows must have a text value");
        }

        formData.append("P_id", packageId.toString());

        // First row maps to required inclusionDetails (AddInclusion.inclusionDetails)
        formData.append("inclusionDetails.text",    rows[0].text);
        formData.append("inclusionDetails.subtext", rows[0].subtext);

        const result = await add(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || `${label} added successfully`);
          onSucess?.();
          onClose();
        } else {
          handleToast("error", result.message || `Failed to add ${label}`);
        }
      }
    } catch (error: any) {
      if (error?.data?.message) return handleToast("error", error.data.message);
      if (error?.data?.errors) {
        const firstError = Object.values(error.data.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) return handleToast("error", firstError[0]);
      }
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the ${label}`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? `Update ${label}` : `Add ${label}`}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">

        <FeatureImageSection
          label={`${label} Image (optional)`}
          OnSetFile={setFeatureImage}
          existingImage={item?.Image ?? undefined}
          resolution="1920x1080"
        />

        <Input
          label="Title"
          type="text"
          name="title"
          defaultValue={states.title}
          onChange={handleChange}
          placeholder={`Enter ${label.toLowerCase()} title`}
          error={errors.title}
          required
        />

        {/* ── Create: dynamic detail rows ── */}
        {!isUpdate && (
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
                  label="Detail Text"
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
              : isUpdate ? `Update ${label}` : `Add ${label}`
          }
          onClick={handleSubmit}
          key="inclusion-submit"
          bgColor="green"
        />

      </Modelitem>
    </ModalLayout>
  );
};