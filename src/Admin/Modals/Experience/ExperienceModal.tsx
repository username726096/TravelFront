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
  useAddExperienceMutation,
  useUpdateExperienceMutation,
  type ExperienceResponse,
} from "../../../Query/Slice/Experience/ExperienceSlice";

interface ExperienceFormProps {
  onClose: () => void;
  item?: ExperienceResponse;
}

export const ExperienceForm = ({ onClose, item }: ExperienceFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addExperience, { isLoading: isAdding }] = useAddExperienceMutation();
  const [updateExperience, { isLoading: isUpdating }] = useUpdateExperienceMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      title: item?.title ?? "",
      subtext: item?.subtext ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isUpdate && !image) {
        return handleToast("error", "Please select an image");
      }

      if (image && image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("title", states.title);
      formData.append("subtext", states.subtext);
      if (image) formData.append("featured_Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());

        const result = await updateExperience(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Experience updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update experience");
        }
      } else {
        const result = await addExperience(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Experience added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add experience");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the experience`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Experience" : "Add Experience"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Experience Image"
          OnSetFile={setFeatureImage}
          existingImage={item?.featured_Image}
          resolution="1920x1080"
        />

        <Input
          label="Title"
          type="text"
          name="title"
          defaultValue={states.title}
          onChange={handleChange}
          placeholder="Enter experience title"
          error={errors.title}
        />

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter experience description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Experience" : "Add Experience")}
          onClick={handleSubmit}
          key="experience-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};