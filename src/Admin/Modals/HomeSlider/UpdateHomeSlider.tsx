import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";

import useToaster from "../../AdminComponents/Toaster/useToaster";
import { useUpdateHomeSliderMutation, type HomeSliderItem } from "../../../Query/Slice/HomeSlider/HomeSlider";

interface EditHomeSliderProps {
  onClose: () => void;
  item: HomeSliderItem;
}

export const EditHomeSlider = ({ onClose, item }: EditHomeSliderProps) => {
  const { handleToast } = useToaster();
  const [updateSlider, { isLoading }] = useUpdateHomeSliderMutation();
  const [image, setFeatureImage] = useState<File>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item.text,
      SubText: item.subText,
      image:item.image,
    },
  });

  const handlePut = async () => {
    try {
      // Check image size if new image is selected
      if (image && image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      // Validate form
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      // Create FormData
      const formData = new FormData();
      formData.append("Id", item.id.toString());
      formData.append("text", states.text);
      formData.append("SubText", states.SubText);
      if (image) {
        formData.append("Image", image);
      }

      // Submit data
      const result = await updateSlider(formData).unwrap();

      if (result.statusCode === 200) {
        handleToast("success", result.message || "Slider updated successfully");
        onClose();
      } else {
        handleToast("error", result.message || "Failed to update slider");
      }
    } catch (error: any) {
      // Handle API errors
      if (error?.data?.message) {
        return handleToast("error", error.data.message);
      }
      if (error?.data?.errors?.Name?.[0]) {
        return handleToast("error", error.data.errors.Name[0]);
      }
      handleToast("error", "An error occurred while updating the slider");
    }
  };

  return (
    <ModalLayout title="Edit Home Slider" isSpecific onClose={onClose}>
      <Modelitem direction="column">
  <FeatureImageSection
  label="Slider Image"
  OnSetFile={setFeatureImage}
  existingImage={item.image}
  resolution="1920x600"
/>

        <Input
          label="Main Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter main heading text"
          error={errors.text}
        />

        <TextArea
          name="SubText"
          onChange={handleChange}
          type="normal"
          defaultValue={states.SubText}
          placeholder="Enter sub-heading or description"
          error={errors.SubText}
        />

        <Crudbutton
          Title={isLoading ? "Updating..." : "Update Slider"}
          onClick={handlePut}
          key="slider-update"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};

