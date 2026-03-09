import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddSocialMutation,
  useUpdateSocialMutation,
  type ResponseSocialDTO,
} from "../../../Query/Slice/Social/SocialSlice";

interface SocialFormProps {
  onClose: () => void;
  item?: ResponseSocialDTO;
}

export const SocialForm = ({ onClose, item }: SocialFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addSocial, { isLoading: isAdding }] = useAddSocialMutation();
  const [updateSocial, { isLoading: isUpdating }] = useUpdateSocialMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item?.text ?? "",
      url: item?.url ?? "",
    },
    validationRules: {
      text: (value) => (value ? undefined : "Name is required!"),
      url: (value) => (value ? undefined : "URL is required!"),
    },
  });

  const handleSubmit = async () => {
    try {
      if (image && image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      if (!isFormValid()) {
        const firstError = Object.values(errors).find(Boolean);
        return handleToast("error", firstError ?? "Please fill all required fields");
      }

      const formData = new FormData();
      formData.append("text", states.text);
      formData.append("url", states.url);
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        formData.append("KeepImage", (!image).toString());

        const result = await updateSocial(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Social updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update social");
        }
      } else {
        const result = await addSocial(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Social added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add social");
        }
      }
    } catch (error: any) {
      console.error("Social submit error:", error);

      let message = `An error occurred while ${isUpdate ? "updating" : "adding"} the social`;
      if (error?.data?.message) message = error.data.message;
      else if (error?.data?.errors) {
        const firstErrorArray = Object.values(error.data.errors)[0] as string[];
        if (firstErrorArray?.[0]) message = firstErrorArray[0];
      } else if (error?.message) message = error.message;

      handleToast("error", message);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Social" : "Add Social"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Social Icon"
          OnSetFile={setFeatureImage}
          existingImage={item?.image ?? undefined}
          resolution="64x64"
        />

        <Input
          label="Name"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="e.g. Facebook"
          error={errors.text}
        />

        <Input
          label="URL"
          type="text"
          name="url"
          defaultValue={states.url}
          onChange={handleChange}
          placeholder="https://..."
          error={errors.url}
        />

        <Crudbutton
          Title={
            isLoading
              ? isUpdate ? "Updating..." : "Adding..."
              : isUpdate ? "Update Social" : "Add Social"
          }
          onClick={handleSubmit}
          key="social-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};