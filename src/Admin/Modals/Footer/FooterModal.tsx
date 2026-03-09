import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddFooterMutation,
  useUpdateFooterMutation,
  useUpdateFooterTextMutation,
  useGetFooterTextQuery,
  type ResponseFooterDTO,
} from "../../../Query/Slice/Footer/FooterSlice";

// ─── Footer Item Form (Add / Update) ────────────────────────────────────────

interface FooterFormProps {
  onClose: () => void;
  item?: ResponseFooterDTO;
}

export const FooterForm = ({ onClose, item }: FooterFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addFooter, { isLoading: isAdding }] = useAddFooterMutation();
  const [updateFooter, { isLoading: isUpdating }] = useUpdateFooterMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item?.text ?? "",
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
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        formData.append("KeepImage", (!image).toString());

        const result = await updateFooter(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Footer updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update footer");
        }
      } else {
        const result = await addFooter(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Footer added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add footer");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the footer`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Footer" : "Add Footer"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Footer Image (optional)"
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
          placeholder="Enter footer text"
          error={errors.text}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Footer" : "Add Footer")}
          onClick={handleSubmit}
          key="footer-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};

// ─── Footer Text Form (Update global footer text) ───────────────────────────

interface FooterTextFormProps {
  onClose: () => void;
}

export const FooterTextForm = ({ onClose }: FooterTextFormProps) => {
  const { handleToast } = useToaster();
  const [updateFooterText, { isLoading }] = useUpdateFooterTextMutation();
  const { data: existingText = "" } = useGetFooterTextQuery();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: existingText,
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("text", states.text);

      const result = await updateFooterText(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Footer text updated successfully");
        onClose();
      } else {
        handleToast("error", result.message || "Failed to update footer text");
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
      handleToast("error", "An error occurred while updating the footer text");
    }
  };

  return (
    <ModalLayout title="Update Footer Text" isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <Input
          label="Footer Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter global footer text"
          error={errors.text}
        />

        <Crudbutton
          Title={isLoading ? "Updating..." : "Update Footer Text"}
          onClick={handleSubmit}
          key="footer-text-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};