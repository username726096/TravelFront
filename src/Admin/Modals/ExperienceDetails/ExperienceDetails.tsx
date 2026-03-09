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
  useAddExperienceDetailsMutation,
  useUpdateExperienceDetailsMutation,
  type ExperienceDetailsListResponse,
} from "../../../Query/Slice/Experience/ExperienceDetailsSlice";

interface ExperienceDetailsFormProps {
  onClose: () => void;
  experienceId: number;
  item?: ExperienceDetailsListResponse;
}

export const ExperienceDetailsForm = ({
  onClose,
  experienceId,
  item,
}: ExperienceDetailsFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addDetails, { isLoading: isAdding }] = useAddExperienceDetailsMutation();
  const [updateDetails, { isLoading: isUpdating }] = useUpdateExperienceDetailsMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      title: item?.title ?? "",
      subtext: item?.subtext ?? "",
      ...(isUpdate ? { sequence: item?.sequence?.toString() ?? "" } : {}),
    },
    validationRules: {
      title: (value) => (value ? undefined : "Title is required!"),
      subtext: (value) => (value ? undefined : "Subtext is required!"),
      ...(isUpdate
        ? {
            sequence: (value) => (value ? undefined : "Sequence is required!"),
          }
        : {}),
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        const firstError = Object.values(errors).find(Boolean);
        return handleToast("error", firstError ?? "Please fill all required fields");
      }

      const formData = new FormData();
      formData.append("title", states.title);
      formData.append("subtext", states.subtext);
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        formData.append("sequence", states.sequence);
        formData.append("KeepImage", (!image).toString());

        const result = await updateDetails(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Experience detail updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update experience detail");
        }
      } else {
        formData.append("Experience_Id", experienceId.toString());

        const result = await addDetails(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Experience detail added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add experience detail");
        }
      }
    } catch (error: any) {
      console.error("ExperienceDetails submit error:", error);

      let message = `An error occurred while ${isUpdate ? "updating" : "adding"} the experience detail`;

      if (error?.data?.message) {
        message = error.data.message;
      } else if (error?.data?.errors) {
        const firstErrorArray = Object.values(error.data.errors)[0] as string[];
        if (firstErrorArray?.[0]) message = firstErrorArray[0];
      } else if (error?.message) {
        message = error.message;
      }

      handleToast("error", message);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Experience Detail" : "Add Experience Detail"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Detail Image (optional)"
          OnSetFile={setFeatureImage}
          existingImage={item?.image ?? undefined}
          resolution="1920x1080"
        />

        <Input
          label="Title"
          type="text"
          name="title"
          defaultValue={states.title}
          onChange={handleChange}
          placeholder="Enter detail title"
          error={errors.title}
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
          placeholder="Enter detail description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={
            isLoading
              ? isUpdate ? "Updating..." : "Adding..."
              : isUpdate ? "Update Detail" : "Add Detail"
          }
          onClick={handleSubmit}
          key="experience-details-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};