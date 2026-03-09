import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useCreatePackageSectionMutation,
  useUpdatePackageSectionMutation,
  type PackageSectionById,
} from "../../../Query/Slice/PackageSection/PackageSectionSlice";

interface PackageSectionFormProps {
  onClose: () => void;
  packageId: number;
  item?: PackageSectionById;
}

export const PackageSectionForm = ({ onClose, packageId, item }: PackageSectionFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [createSection, { isLoading: isCreating }] = useCreatePackageSectionMutation();
  const [updateSection, { isLoading: isUpdating }] = useUpdatePackageSectionMutation();
  const isLoading = isCreating || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item?.text ?? "",
      subtext: item?.subtext ?? "",
      sequence: item?.sequence?.toString() ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (image && image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("text", states.text);
      formData.append("subtext", states.subtext);
      if (image) formData.append("image", image);

      if (isUpdate) {
        formData.append("id", item.id!.toString());
        formData.append("sequence", states.sequence);
        formData.append("keepImage", (!image).toString());

        const result = await updateSection(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Section updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update section");
        }
      } else {
        formData.append("packageId", packageId.toString());

        const result = await createSection(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Section added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add section");
        }
      }
    } catch (error: any) {
      if (error?.data?.message) {
        return handleToast("error", error.data.message);
      }
      if (error?.data?.errors) {
        const firstError = Object.values(error.data.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) {
          return handleToast("error", firstError[0]);
        }
      }
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the section`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Package Section" : "Add Package Section"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Section Image (optional)"
          OnSetFile={setFeatureImage}
          existingImage={item?.image ?? undefined}
          resolution="1920x1080"
        />

        <Input
          label="Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter section heading"
          error={errors.text}
        />

        {isUpdate && (
          <Input
            label="Sequence"
            type="number"
            name="sequence"
            defaultValue={states.sequence}
            onChange={handleChange}
            placeholder="Enter display order"
            error={errors.sequence}
          />
        )}

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter section description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Section" : "Add Section")}
          onClick={handleSubmit}
          key="package-section-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};