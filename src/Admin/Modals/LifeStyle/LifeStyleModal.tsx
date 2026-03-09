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
  useAddLifeStyleMutation,
  useUpdateLifeStyleMutation,
  type LifeStyleResponse,
} from "../../../Query/Slice/LifeStyle/LifeStyleSlice";

interface LifeStyleFormProps {
  onClose: () => void;
  item?: LifeStyleResponse;
}

export const LifeStyleForm = ({ onClose, item }: LifeStyleFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addLifeStyle, { isLoading: isAdding }] = useAddLifeStyleMutation();
  const [updateLifeStyle, { isLoading: isUpdating }] = useUpdateLifeStyleMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item?.text ?? "",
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
      formData.append("text", states.text);
      formData.append("subtext", states.subtext);
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());

        const result = await updateLifeStyle(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Lifestyle updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update lifestyle");
        }
      } else {
        const result = await addLifeStyle(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Lifestyle added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add lifestyle");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the lifestyle`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Lifestyle" : "Add Lifestyle"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Lifestyle Image"
          OnSetFile={setFeatureImage}
          existingImage={item?.image}
          resolution="1920x1080"
        />

        <Input
          label="Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter lifestyle heading"
          error={errors.text}
        />

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter lifestyle description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Lifestyle" : "Add Lifestyle")}
          onClick={handleSubmit}
          key="lifestyle-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};