import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import { useForm } from "../../AdminComponents/useForm";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddBlogTypeMutation,
  useUpdateBlogTypeMutation,
  type ResponseImageTypeDTO,
} from "../../../Query/Slice/Blog/BlogType/BlogTypeSlice";

interface BlogTypeFormProps {
  onClose: () => void;
  item?: ResponseImageTypeDTO;
}

export const BlogTypeForm = ({ onClose, item }: BlogTypeFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addBlogType, { isLoading: isAdding }] = useAddBlogTypeMutation();
  const [updateBlogType, { isLoading: isUpdating }] = useUpdateBlogTypeMutation();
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
      formData.append("title", states.title);

      if (isUpdate) {
        formData.append("id", item.id.toString());
        const result = await updateBlogType(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Blog type updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update blog type");
        }
      } else {
        const result = await addBlogType(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Blog type added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add blog type");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the blog type`);
    }
  };

  return (
    <ModalLayout title={isUpdate ? "Update Blog Type" : "Add Blog Type"} isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <Input
          label="Title"
          type="text"
          name="title"
          defaultValue={states.title}
          onChange={handleChange}
          placeholder="Enter blog type title"
          error={errors.title}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Blog Type" : "Add Blog Type")}
          onClick={handleSubmit}
          key="blog-type-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};