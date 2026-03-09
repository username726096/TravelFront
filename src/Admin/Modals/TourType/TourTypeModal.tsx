import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddTourTypeMutation,
  useUpdateTourTypeMutation,
  type TourTypeResponse,
} from "../../../Query/Slice/TourType/TourTypeSlice";

interface TourTypeFormProps {
  onClose: () => void;
  item?: TourTypeResponse;
}

export const TourTypeForm = ({ onClose, item }: TourTypeFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addTourType, { isLoading: isAdding }] = useAddTourTypeMutation();
  const [updateTourType, { isLoading: isUpdating }] = useUpdateTourTypeMutation();
  const isLoading = isAdding || isUpdating;

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      Title: item?.title ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("Title", states.Title);

      if (isUpdate) {
        formData.append("id", item.id.toString());

        const result = await updateTourType(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Tour type updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update tour type");
        }
      } else {
        const result = await addTourType(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Tour type added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add tour type");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the tour type`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Tour Type" : "Add Tour Type"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <Input
          label="Title"
          type="text"
          name="Title"
          defaultValue={states.Title}
          onChange={handleChange}
          placeholder="Enter tour type title"
          error={errors.Title}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Tour Type" : "Add Tour Type")}
          onClick={handleSubmit}
          key="tour-type-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};