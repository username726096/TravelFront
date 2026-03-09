import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import { Deletebutton } from "../../AdminComponents/Buttons/Deletebutton";
import UpdateButton from "../../AdminComponents/Buttons/Updatebutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddPackageFeatureMutation,
  useUpdatePackageFeatureMutation,
  useRemovePackageFeatureMutation,
  useGetPackageFeaturesByPackageIdQuery,
  type PackageFeatureResponseDTO,
} from "../../../Query/Slice/PackageFeature/PackageFeatureSlice";

interface PackageFeatureFormProps {
  onClose: () => void;
  sectionId: number; // P_Id for create
  onSucess?: () => void;

  
}

interface InlineEditProps {
  item: PackageFeatureResponseDTO;
  onDone: () => void;
  onSucess?: () => void;

}

const InlineEditForm = ({ item, onDone , onSucess }: InlineEditProps) => {
  const { handleToast } = useToaster();
  const [updateFeature, { isLoading }] = useUpdatePackageFeatureMutation();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item.text ?? "",
      subtext: item.subtext ?? "",
    },
  });

  const handleSubmit = async () => {
    if (!isFormValid()) return handleToast("error", Object.values(errors)[0]);

    try {
      const formData = new FormData();
      formData.append("id", item.id.toString());
      formData.append("text", states.text);
      formData.append("subtext", states.subtext);

      const result = await updateFeature(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Feature updated");
        onDone();
        onSucess?.();

      } else {
        handleToast("error", result.message || "Failed to update feature");
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "0.75rem", background: "#f0f7ff", borderRadius: "6px" }}>
      <Input
        label="Text"
        type="text"
        name="text"
        defaultValue={states.text}
        onChange={handleChange}
        placeholder="Feature title"
        error={errors.text}
      />
      <TextArea
        name="subtext"
        onChange={handleChange}
        type="normal"
        defaultValue={states.subtext}
        placeholder="Feature description"
        error={errors.subtext}
      />
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <Crudbutton
          Title={isLoading ? "Saving..." : "Save"}
          onClick={handleSubmit}
          bgColor="green"
        />
        <Crudbutton
          Title="Cancel"
          onClick={onDone}
          bgColor="gray"
        />
      </div>
    </div>
  );
};

export const PackageFeatureForm = ({ onClose, sectionId,onSucess }: PackageFeatureFormProps) => {
  const { handleToast } = useToaster();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: features = [], isLoading: isFetching } =
    useGetPackageFeaturesByPackageIdQuery(sectionId);

  const [addFeature,    { isLoading: isAdding   }] = useAddPackageFeatureMutation();
  const [removeFeature] = useRemovePackageFeatureMutation();

  const { states, handleChange, errors, isFormValid, resetForm } = useForm({
    initialValues: { text: "", subtext: "" },
  });


  const handleAdd = async () => {
    if (!isFormValid()) return handleToast("error", Object.values(errors)[0]);

    try {
      const formData = new FormData();
      formData.append("P_Id", sectionId.toString());
      formData.append("text", states.text);
      formData.append("subtext", states.subtext);

      const result = await addFeature(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Feature added");
        resetForm();
        onSucess?.();

        setShowAddForm(false);
      } else {
        handleToast("error", result.message || "Failed to add feature");
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred");
    }
  };

  const handleDelete = async (id: number) => {
    try {


      const result = await removeFeature(id).unwrap();
      if (result.statusCode === 200) {
        onSucess?.();

        handleToast("success", result.message || "Feature deleted");
      } else {
        handleToast("error", result.message || "Failed to delete feature");
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred");
    }
  };

  return (
    <ModalLayout
      title="Package Feature Highlights"
      isSpecific
      onClose={onClose}
      maxHeight="85vh"
    >
      <Modelitem direction="column">

        {isFetching ? (
          <p style={{ color: "#6b7280", fontSize: "14px" }}>Loading features...</p>
        ) : features.length === 0 ? (
          <p style={{ color: "#6b7280", fontSize: "14px" }}>No features added yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {features.map((feature) =>
              editingId === feature.id ? (
                <InlineEditForm
                  key={feature.id}
                  item={feature}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <div
                  key={feature.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.65rem 0.75rem",
                    background: "#f9fafb",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    gap: "0.75rem",
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "13px", color: "#111827", marginBottom: "2px" }}>
                      {feature.text}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {feature.subtext}
                    </div>
                  </div>
                  <div className="L-admin-controls" style={{ display: "flex", gap: "0.4rem", flexShrink: 0 }}>
                    <UpdateButton onClick={() => setEditingId(feature.id)} />
                    <Deletebutton
                      onClick={() => handleDelete(feature.id)}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {showAddForm ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "0.75rem", background: "#f0fff4", border: "1px solid #d1fae5", borderRadius: "6px" }}>
            <Input
              label="Text"
              type="text"
              name="text"
              defaultValue={states.text}
              onChange={handleChange}
              placeholder=""
              error={errors.text}
            />
            <TextArea
              name="subtext"
              onChange={handleChange}
              type="normal"
              defaultValue={states.subtext}
              placeholder=""
              error={errors.subtext}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Crudbutton
                Title={isAdding ? "Adding..." : "Add Feature"}
                onClick={handleAdd}
                bgColor="green"
              />
              <Crudbutton
                Title="Cancel"
                onClick={() => { setShowAddForm(false); resetForm(); }}
                bgColor="gray"
              />
            </div>
          </div>
        ) : (
          <Crudbutton
            Title="+ Add Feature"
            onClick={() => setShowAddForm(true)}
            bgColor="green"
          />
        )}

      </Modelitem>
    </ModalLayout>
  );
};