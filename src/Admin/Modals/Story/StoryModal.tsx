import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import { useAddStoryImageMutation } from "../../../Query/Slice/Story/StorySlice";

interface StoryImageFormProps {
  onClose: () => void;
}

export const StoryImageForm = ({ onClose }: StoryImageFormProps) => {
  const { handleToast } = useToaster();
  const [addStoryImage, { isLoading }] = useAddStoryImageMutation();

  const [image, setFeatureImage] = useState<File | undefined>();

  const handleSubmit = async () => {
    try {
      if (!image) {
        return handleToast("error", "Please select an image");
      }

      if (image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      const formData = new FormData();
      formData.append("Image", image);

      const result = await addStoryImage(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Story image added successfully");
        onClose();
      } else {
        handleToast("error", result.message || "Failed to add story image");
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
      handleToast("error", "An error occurred while adding the story image");
    }
  };

  return (
    <ModalLayout title="Add Story Image" isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <FeatureImageSection
          label="Story Image"
          OnSetFile={setFeatureImage}
          resolution="1080x1920"
        />

        <Crudbutton
          Title={isLoading ? "Adding..." : "Add Story Image"}
          onClick={handleSubmit}
          key="story-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};