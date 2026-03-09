import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddImageTypeMutation,
  useUpdateImageTypeMutation,
  type ResponseImageTypeDTO,
} from "../../../Query/Slice/ImageType/ImageTypeSlice";

interface ImageTypeFormProps {
  onClose: () => void;
  item?: ResponseImageTypeDTO;
}

export const ImageTypeForm = ({ onClose, item }: ImageTypeFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addImageType, { isLoading: isAdding }] = useAddImageTypeMutation();
  const [updateImageType, { isLoading: isUpdating }] = useUpdateImageTypeMutation();
  const isLoading = isAdding || isUpdating;

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      title: item?.title ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("data", states.title);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        const result = await updateImageType(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Image type updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update image type");
        }
      } else {
        const result = await addImageType(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Image type added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add image type");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the image type`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Image Type" : "Add Image Type"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <Input
          label="Title"
          type="text"
          name="title"
          defaultValue={states.title}
          onChange={handleChange}
          placeholder="Enter image type title"
          error={errors.title}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Image Type" : "Add Image Type")}
          onClick={handleSubmit}
          key="imagetype-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};