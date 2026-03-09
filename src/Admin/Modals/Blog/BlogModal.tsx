import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import { useAddBlogMutation, useUpdateBlogMutation, type BlogResponse } from "../../../Query/Slice/Blog/Blogs/BlogSlice";
import Select from "../../AdminComponents/Input/Select";
import { useAppSelector } from "../../../Query/Store/Store";

interface BlogFormProps {
  onClose: () => void;
  item?: BlogResponse;
}

export const BlogForm = ({ onClose, item }: BlogFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addBlog, { isLoading: isAdding }] = useAddBlogMutation();
  const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
  const isLoading = isAdding || isUpdating;
  const blogTypes = useAppSelector((state) => state.BlogType.BlogTypes);


  const blogTypeOptions = blogTypes.map((type) => ({
    key: type.title,
    value: type.id.toString(),
  }));

  const [image, setFeatureImage] = useState<File | undefined>();
  const [selectedBlogTypeId, setSelectedBlogTypeId] = useState<string>(
    item?.blogTypeID?.toString() ?? ""
  );

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      Title: item?.title ?? "",
      Writer: item?.writer ?? "",
      subText: item?.subText ?? "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isUpdate && !image) {
        return handleToast("error", "Please select an image");
      }

   
      // if (!selectedBlogTypeId) {
      //   return handleToast("error", "Please select a blog type");
      // }

      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      const formData = new FormData();
      formData.append("Title", states.Title);
      formData.append("Writer", states.Writer);
      formData.append("subText", states.subText);
      formData.append("BlogTypeId", selectedBlogTypeId);
      if (image) formData.append("Featured_Image", image);

      if (isUpdate) {
        formData.append("Id", item.id.toString());
        const result = await updateBlog(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Blog updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update blog");
        }
      } else {
        const result = await addBlog(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Blog added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add blog");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the blog`);
    }
  };

  return (
    <ModalLayout title={isUpdate ? "Update Blog" : "Add Blog"} isSpecific onClose={onClose}>
      <Modelitem direction="column">
        <FeatureImageSection
          label="Blog Featured Image"
          OnSetFile={setFeatureImage}
          existingImage={item?.featured_Image}
          resolution="1920x1080"
        />

        <Input
          label="Title"
          type="text"
          name="Title"
          defaultValue={states.Title}
          onChange={handleChange}
          placeholder="Enter blog title"
          error={errors.Title}
        />

        <Input
          label="Writer"
          type="text"
          name="Writer"
          defaultValue={states.Writer}
          onChange={handleChange}
          placeholder="Enter writer name"
          error={errors.Writer}
        />

        <Select
          label="Blog Type"
          name="BlogTypeId"
          options={blogTypeOptions}
          handler={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setSelectedBlogTypeId(e.target.value)
          }
          defaultValue={
            selectedBlogTypeId
              ? blogTypeOptions.find((o) => o.value === selectedBlogTypeId)
              : undefined
          }
        />

        <TextArea
          name="subText"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subText}
          placeholder="Enter blog sub-text or description"
          error={errors.subText}
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Blog" : "Add Blog")}
          onClick={handleSubmit}
          key="blog-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};