import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddMutation,
  useUpdateMutation,
  type PolicyUpdateDTO,
} from "../../../Query/Slice/PackagePolicy/PackagePolicySlice";

interface PackagePolicyFormProps {
  onClose: () => void;
  packageId: number;
  item?: PolicyUpdateDTO;
  onSuccess?: () => void;
}

export const PackagePolicyForm = ({ onClose, packageId, item, onSuccess }: PackagePolicyFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [add,    { isLoading: isAdding   }] = useAddMutation();
  const [update, { isLoading: isUpdating }] = useUpdateMutation();
  const isLoading = isAdding || isUpdating;

  const [image,        setImage       ] = useState<File | undefined>();
  const [imageRemoved, setImageRemoved] = useState(false);
  const [isImageFile,  setIsImageFile ] = useState(true);

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text:    item?.text    ?? "",
      subtext: item?.subtext ?? "",
    },
  });

  const handleFileSet = (file: File | undefined) => {
    setImage(file);
    if (file) setImageRemoved(false);
  };

  const handleImageRemoved = () => {
    setImageRemoved(true);
    setImage(undefined);
  };

  const resolveKeepImage = (): boolean => {
    if (image)        return true;   // new file selected
    if (imageRemoved) return false;  // explicitly removed
    return true;                     // untouched — keep existing
  };

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("text",    states.text);
      formData.append("subtext", states.subtext);
      formData.append("isImage", isImageFile.toString());
      if (image) formData.append("Image", image);

      if (isUpdate) {
        formData.append("Id",        item.id.toString());
        formData.append("KeepImage", resolveKeepImage().toString());

        const result = await update(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Policy updated successfully");
          onSuccess?.();
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update policy");
        }
      } else {
        formData.append("P_id", packageId.toString());

        const result = await add(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Policy added successfully");
          onSuccess?.();
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add policy");
        }
      }
    } catch (error: any) {
      if (error?.data?.message) return handleToast("error", error.data.message);
      if (error?.data?.errors) {
        const firstError = Object.values(error.data.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) return handleToast("error", firstError[0]);
      }
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the policy`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Policy" : "Add Policy"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">

        <FeatureImageSection
          label="Policy Image (optional)"
          OnSetFile={handleFileSet}
          onRemove={handleImageRemoved}
          onIsImageChange={(isImg) => setIsImageFile(isImg)} // 👈 required to fire OnSetFile
          existingImage={item?.Image ?? undefined}
          resolution="1920x1080"
        />

        <Input
          label="Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter policy title"
          error={errors.text}
          required
        />

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter policy description"
          error={errors.subtext}
        />

        <Crudbutton
          Title={
            isLoading
              ? isUpdate ? "Updating..." : "Adding..."
              : isUpdate ? "Update Policy" : "Add Policy"
          }
          onClick={handleSubmit}
          key="policy-submit"
          bgColor="green"
        />

      </Modelitem>
    </ModalLayout>
  );
};