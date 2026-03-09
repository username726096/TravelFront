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
  useAddExploreMutation,
  useUpdateExploreMutation,
  type ExploreResponse,
} from "../../../Query/Slice/Explore/ExploreSlice";
import { useGetAllTourTypesQuery } from "../../../Query/Slice/TourType/TourTypeSlice";
import Select from "../../AdminComponents/Input/Select";


interface ExploreFormProps {
  onClose: () => void;
  item?: ExploreResponse;
}

export const ExploreForm = ({ onClose, item }: ExploreFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addExplore, { isLoading: isAdding }] = useAddExploreMutation();
  const [updateExplore, { isLoading: isUpdating }] = useUpdateExploreMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();
  const [selectedTourType, setSelectedTourType] = useState<string>(
    item?.tourtype ? item.tourtype.toString() : ""
  );

  // Fetch all tour types — optional, skip gracefully if unavailable
  const { data: tourTypes = [] } = useGetAllTourTypesQuery();

  const tourTypeOptions = tourTypes.map((t) => ({
    key: t.title,
    value: t.id.toString(),
  }));

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      title: item?.title ?? "",
      subtext: item?.subtext ?? "",
      color: item?.color ?? "",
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
      formData.append("color", states.color);
      if (selectedTourType) formData.append("tourtype", selectedTourType);
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("id", item.id.toString());

        const result = await updateExplore(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Explore updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update explore");
        }
      } else {
        const result = await addExplore(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Explore added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add explore");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the explore`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Explore" : "Add Explore"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Explore Image"
          OnSetFile={setFeatureImage}
          existingImage={item?.image}
          resolution="1920x1080"
        />

        <Input
          label="Title"
          type="text"
          name="title"
          defaultValue={states.title}
          onChange={handleChange}
          placeholder="Enter explore title"
          error={errors.title}
        />

        <Input
          label="Color"
          type="color"
          name="color"
          defaultValue={states.color}
          onChange={handleChange}
          placeholder="Pick a color"
          error={errors.color}
        />

        <Select
          label="Tour Type"
          name="tourtype"
          options={tourTypeOptions}
          handler={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedTourType(e.target.value)}
          defaultValue={
            selectedTourType
              ? tourTypeOptions.find((o) => o.value === selectedTourType)
              : undefined
          }
        />

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter explore description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Explore" : "Add Explore")}
          onClick={handleSubmit}
          key="explore-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};