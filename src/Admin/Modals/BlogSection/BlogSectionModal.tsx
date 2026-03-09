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
  useAddBlogSectionMutation,
  useUpdateBlogSectionMutation,
  type BlogSectionResponse,
} from "../../../Query/Slice/Blog/BlogSection/BlogSectionSlice";

interface BlogSectionFormProps {
  onClose: () => void;
  blogId: number;
  item?: BlogSectionResponse;
}

export const BlogSectionForm = ({ onClose, blogId, item }: BlogSectionFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addBlogSection, { isLoading: isAdding }] = useAddBlogSectionMutation();
  const [updateBlogSection, { isLoading: isUpdating }] = useUpdateBlogSectionMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      Text: item?.text ?? "",
      Subtext: item?.subtext ?? "",
      ...(isUpdate ? { Sequence: item?.sequence?.toString() ?? "" } : {}),
    },
    validationRules: {
      Text: (value) => (value ? undefined : "Text is required!"),
      Subtext: (value) => (value ? undefined : "Subtext is required!"),
      ...(isUpdate
        ? {
            Sequence: (value) =>
              value ? undefined : "Sequence is required!",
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
      formData.append("Text", states.Text);
      formData.append("Subtext", states.Subtext);
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        formData.append("Sequence", states.Sequence);
        formData.append("KeepImage", (!image).toString());

        const result = await updateBlogSection(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Section updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update section");
        }
      } else {
        formData.append("BlogId", blogId.toString());

        const result = await addBlogSection(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Section added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add section");
        }
      }
   } catch (error: any) {
      console.error("BlogSection submit error:", error);

      let message = `An error occurred while ${isUpdate ? "updating" : "adding"} the section`;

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
      title={isUpdate ? "Update Blog Section" : "Add Blog Section"}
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
          name="Text"
          defaultValue={states.Text}
          onChange={handleChange}
          placeholder="Enter section heading"
          error={errors.Text}
        />

        {isUpdate && (
          <Input
            label="Sequence"
            type="number"
            name="Sequence"
            defaultValue={states.Sequence}
            onChange={handleChange}
            placeholder="Enter display order"
            error={errors.Sequence}
          />
        )}

        <TextArea
          name="Subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.Subtext}
          placeholder="Enter section body text"
          error={errors.Subtext}
        />

        <Crudbutton
          Title={
            isLoading
              ? isUpdate ? "Updating..." : "Adding..."
              : isUpdate ? "Update Section" : "Add Section"
          }
          onClick={handleSubmit}
          key="blog-section-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};