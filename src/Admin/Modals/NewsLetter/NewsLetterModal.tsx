import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import { useSubscribeMutation } from "../../../Query/Slice/Newsletter/NewsletterSlice";

interface NewsLetterFormProps {
  onClose: () => void;
}

export const NewsLetterForm = ({ onClose }: NewsLetterFormProps) => {
  const { handleToast } = useToaster();
  const [subscribe, { isLoading }] = useSubscribeMutation();

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      email: "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("email", states.email);

      const result = await subscribe(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Subscribed successfully");
        onClose();
      } else {
        handleToast("error", result.message || "Failed to subscribe");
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
      handleToast("error", "An error occurred while subscribing");
    }
  };

  return (
    <ModalLayout title="Subscribe to Newsletter" isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <Input
          label="Email"
          type="email"
          name="email"
          defaultValue={states.email}
          onChange={handleChange}
          placeholder="Enter email address"
          error={errors.email}
        />

        <Crudbutton
          Title={isLoading ? "Subscribing..." : "Subscribe"}
          onClick={handleSubmit}
          key="newsletter-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};