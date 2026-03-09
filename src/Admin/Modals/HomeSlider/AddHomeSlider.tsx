import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import { useAddHomeSliderMutation } from "../../../Query/Slice/HomeSlider/HomeSlider";

interface AddHomeSliderProps {
  onClose: () => void;
}

export const AddHomeSlider = ({ onClose }: AddHomeSliderProps) => {
  const { handleToast } = useToaster();
  const [addSlider, { isLoading }] = useAddHomeSliderMutation();
  const [image, setFeatureImage] = useState<File>();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: "",
      SubText: "",
    }
  });

  const handlePost = async () => {
    try {
      // Check if image is selected
      if (!image) {
        return handleToast("error", "Please select an image");
      }

      // Check image size
      if (image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      // Validate form
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      // Create FormData
      const formData = new FormData();
      formData.append("text", states.text);
      formData.append("SubText", states.SubText);
      formData.append("Image", image);

      // Submit data
      const result = await addSlider(formData).unwrap();

      if (result.statusCode === 200) {
        handleToast("success", result.message || "Slider added successfully");
        onClose();
      } else {
        handleToast("error", result.message || "Failed to add slider");
      }
    } catch (error: any) {
      // Handle API errors
      if (error?.data?.message) {
        return handleToast("error", error.data.message);
      }
      if (error?.data?.errors) {
        const firstError = Object.values(error.data.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) {
          return handleToast("error", firstError[0]);
        }
      }
      handleToast("error", "An error occurred while adding the slider");
    }
  };

  return (
    <ModalLayout title="Add Home Slider" isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <FeatureImageSection
          label="Slider Image"
          OnSetFile={setFeatureImage}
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
          Title={isLoading ? "Adding..." : "Add Slider"}
          onClick={handlePost}
          key="slider-add"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};