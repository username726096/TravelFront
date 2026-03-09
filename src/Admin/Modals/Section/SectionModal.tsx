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
  useAddSectionMutation,
  useUpdateSectionMutation,
  type SectionResponse,
} from "../../../Query/Slice/Section/SectionSlice";

interface SectionFormProps {
  onClose: () => void;
  item?: SectionResponse;
}

export const SectionForm = ({ onClose, item }: SectionFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addSection, { isLoading: isAdding }] = useAddSectionMutation();
  const [updateSection, { isLoading: isUpdating }] = useUpdateSectionMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();
  const [imageRemoved, setImageRemoved] = useState(false);

  const { states, handleChange, handleChangeManual, errors, isFormValid } = useForm({
    initialValues: {
      Title: item?.text ?? "",
      Description: item?.altText ?? "",
      Name: item?.name ?? "",
      isImage: item?.imageUrl ? "true" : "false",
    },
  });

  const handleFileSet = (file: File | undefined) => {
    setFeatureImage(file);
    if (file) {
      setImageRemoved(false); // user picked new file, not removed
    }
  };

  // Called when user clicks the X button
  const handleImageRemoved = () => {
    setImageRemoved(true);
    setFeatureImage(undefined);
  };

  const handleIsImageChange = (isImg: boolean) => {
    handleChangeManual("isImage", isImg ? "true" : "false");
  };


  const resolveKeepImage = (): boolean => {
    if (image) return true;        // new file selected
    if (imageRemoved) return false; // explicitly deleted
    return true;                   // untouched
  };
const RESERVED_SECTIONS = [
  "Hero", "LimitedEditions", "Packages", "OurStory", "Explore",
  "EnhancedDestinations", "LifestylesSpotlights", "ExploreWay",
  "BestQuality", "Testimonials", "Gallery", "WanderWords"
];

const isReservedSection = isUpdate && RESERVED_SECTIONS.includes(item?.name ?? "");
  const handleSubmit = async () => {
    try {


      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const keepImage = resolveKeepImage();

      const formData = new FormData();
      formData.append("Title", states.Title);
      formData.append("Name", states.Name);
      formData.append("isImage", states.isImage);
      if (states.Description) formData.append("Description", states.Description);
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("Id", item.id.toString());
        formData.append("KeepImage", keepImage.toString());

        const result = await updateSection(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Section updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update section");
        }
      } else {
        const result = await addSection(formData).unwrap();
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
      title={isUpdate ? "Update Section" : "Add Section"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Section Image (optional)"
          OnSetFile={handleFileSet}
          onRemove={handleImageRemoved}
          onIsImageChange={handleIsImageChange}
          existingImage={item?.imageUrl ?? undefined}
          resolution="1920x1080"
        />

       <Input
  label="Name"
  type="text"
  name="Name"
  defaultValue={states.Name}
  onChange={handleChange}
  placeholder="Enter section identifier name"
  error={errors.Name}
  disabled={isReservedSection}  
/>
        <Input
          label="Title"
          type="text"
          name="Title"
          defaultValue={states.Title}
          onChange={handleChange}
          placeholder="Enter section title"
          error={errors.Title}
        />

        <TextArea
          name="Description"
          onChange={handleChange}
          type="normal"
          defaultValue={states.Description}
          placeholder="Enter section description"
          error={errors.Description}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Section" : "Add Section")}
          onClick={handleSubmit}
          key="section-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};