import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {

  useUpdateFooterTextMutation,
  useGetFooterTextQuery,
} from "../../../Query/Slice/Footer/FooterSlice";

interface FooterTextFormProps {
  onClose: () => void;
}

export const FooterTextForm = ({ onClose }: FooterTextFormProps) => {
  const { handleToast } = useToaster();
  const [updateFooterText, { isLoading }] = useUpdateFooterTextMutation();
  const { data: existingText = "" } = useGetFooterTextQuery();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      text: existingText,
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("text", states.text);

      const result = await updateFooterText(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Footer text updated successfully");
        onClose();
      } else {
        handleToast("error", result.message || "Failed to update footer text");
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
      handleToast("error", "An error occurred while updating the footer text");
    }
  };

  return (
    <ModalLayout title="Update Footer Text" isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <Input
          label="Footer Text"
          type="text"
          name="text"
          defaultValue={states.text}
          onChange={handleChange}
          placeholder="Enter global footer text"
          error={errors.text}
        />

        <Crudbutton
          Title={isLoading ? "Updating..." : "Update Footer Text"}
          onClick={handleSubmit}
          key="footer-text-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};