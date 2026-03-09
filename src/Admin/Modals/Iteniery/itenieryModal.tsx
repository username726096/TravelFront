import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddItineraryMutation,
  useUpdateItineraryMutation,
  type ItineraryResponseDTO,
} from "../../../Query/Slice/Itinerary/ItinerarySlice";

interface ItineraryFormProps {
  onClose: () => void;
  // packageId is optional — if provided the itinerary belongs to a package,
  // if omitted it belongs to an experience (P_id not sent)
  packageId?: number;
  item?: ItineraryResponseDTO;
  onSuccess?: () => void;
}

export const ItineraryForm = ({ onClose, packageId, item,onSuccess }: ItineraryFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addItinerary, { isLoading: isAdding }] = useAddItineraryMutation();
  const [updateItinerary, { isLoading: isUpdating }] = useUpdateItineraryMutation();
  const isLoading = isAdding || isUpdating;

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      Question: item?.question ?? "",
      Answer: item?.answer ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("Question", states.Question);
      formData.append("Answer", states.Answer);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        formData.append("isPackage", (packageId !== undefined).toString());

        const result = await updateItinerary(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Itinerary updated successfully");
          onSuccess?.()
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update itinerary");
        }
      } else {
        if (packageId !== undefined) {
          formData.append("P_id", packageId.toString());
        }

        const result = await addItinerary(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Itinerary added successfully");
          onClose();
          onSuccess?.()
        } else {
          handleToast("error", result.message || "Failed to add itinerary");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the itinerary`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Itinerary" : "Add Itinerary"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <Input
          label="Question"
          type="text"
          name="Question"
          defaultValue={states.Question}
          onChange={handleChange}
          placeholder="Enter itinerary question"
          error={errors.Question}
        />

        <TextArea
          name="Answer"
          onChange={handleChange}
          type="normal"
          defaultValue={states.Answer}
          placeholder="Enter itinerary answer"
          error={errors.Answer}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Itinerary" : "Add Itinerary")}
          onClick={handleSubmit}
          key="itinerary-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};