import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddExtraFeatureMutation,
  useUpdateExtraFeatureMutation,
  type ResponseExtraFeature,
} from "../../../Query/Slice/ExtraFeature/ExtraFeatureSlice";

interface ExtraFeatureFormProps {
  onClose: () => void;
  packageId: number;
  item?: ResponseExtraFeature;
  onSuccess?: () => void;

}

export const ExtraFeatureForm = ({ onClose, packageId, item,onSuccess }: ExtraFeatureFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addExtraFeature, { isLoading: isAdding }] = useAddExtraFeatureMutation();
  const [updateExtraFeature, { isLoading: isUpdating }] = useUpdateExtraFeatureMutation();
  const isLoading = isAdding || isUpdating;

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: item?.text ?? "",
      subtext: item?.subtext ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("text", states.text);
      formData.append("subtext", states.subtext);

      if (isUpdate) {
        formData.append("id", item.id.toString());

        const result = await updateExtraFeature(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Feature updated successfully");
          onSuccess?.();
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update feature");
        }
      } else {
        formData.append("P_id", packageId.toString());

        const result = await addExtraFeature(formData).unwrap();
        if (result.statusCode === 200) {
          onSuccess?.();
          handleToast("success", result.message || "Feature added successfully");
          onSuccess?.();
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add feature");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the feature`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Extra Feature" : "Add Extra Feature"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <Input
          label="Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter feature heading"
          error={errors.text}
        />

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter feature description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Feature" : "Add Feature")}
          onClick={handleSubmit}
          key="extra-feature-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};