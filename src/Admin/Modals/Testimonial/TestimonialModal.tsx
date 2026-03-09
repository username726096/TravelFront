import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddTestimonialMutation,
  useUpdateTestimonialMutation,
  type TestimonialResponse,
} from "../../../Query/Slice/Testimonial/TestimonialSlice";

interface TestimonialFormProps {
  onClose: () => void;
  item?: TestimonialResponse;
}

export const TestimonialForm = ({ onClose, item }: TestimonialFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addTestimonial, { isLoading: isAdding }] = useAddTestimonialMutation();
  const [updateTestimonial, { isLoading: isUpdating }] = useUpdateTestimonialMutation();
  const isLoading = isAdding || isUpdating;

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      writer: item?.writer ?? "",
      subtext: item?.subtext ?? "",
      Writer_info: item?.writer_info ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("writer", states.writer);
      formData.append("subtext", states.subtext);
      formData.append("Writer_info", states.Writer_info);

      if (isUpdate) {
        formData.append("id", item.id.toString());

        const result = await updateTestimonial(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Testimonial updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update testimonial");
        }
      } else {
        const result = await addTestimonial(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Testimonial added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add testimonial");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the testimonial`);
    }
  };

  return (
    <ModalLayout
      title={isUpdate ? "Update Testimonial" : "Add Testimonial"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <Input
          label="Writer"
          type="text"
          name="writer"
          defaultValue={states.writer}
          onChange={handleChange}
          placeholder="Enter writer name"
          error={errors.writer}
        />

        <Input
          label="Writer Info"
          type="text"
          name="Writer_info"
          defaultValue={states.Writer_info}
          onChange={handleChange}
          placeholder="Enter writer info (e.g. role or location)"
          error={errors.Writer_info}
        />

        <TextArea
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter testimonial text"
          error={errors.subtext}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Testimonial" : "Add Testimonial")}
          onClick={handleSubmit}
          key="testimonial-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};