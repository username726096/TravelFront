import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import Select from "../../AdminComponents/Input/Select";
import {
  useAddGalleryMutation,
  type GalleryResponse,
} from "../../../Query/Slice/Gallery/GallerySlice";
import { useGetAllImageTypesQuery } from "../../../Query/Slice/ImageType/ImageTypeSlice";

interface GalleryFormProps {
  onClose: () => void;
  item?: GalleryResponse;
}

const mediaOptions = [
  { key: "Image", value: "true" },
  { key: "Video", value: "false" },
];

export const GalleryForm = ({ onClose, item }: GalleryFormProps) => {
  const { handleToast } = useToaster();
  const [addGallery, { isLoading }] = useAddGalleryMutation();

  const { data: imageTypes = [] } = useGetAllImageTypesQuery();
  const imageTypeOptions = imageTypes.map((type) => ({
    key: type.title,
    value: type.id.toString(),
  }));

  const [file, setFile] = useState<File | undefined>();
  const [imageTypeId, setImageTypeId] = useState<string>(
    item?.imageType?.toString() ?? ""
  );
  const [isImageStr, setIsImageStr] = useState<string>("true");
  const isImage = isImageStr === "true";
  const mediaLabel = isImage ? "Image" : "Video";

  const handleSubmit = async () => {
    try {
      if (!file) {
        return handleToast("error", `Please select a ${mediaLabel.toLowerCase()}`);
      }

      if (isImage && file.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      if (!imageTypeId) {
        return handleToast("error", "Please select an image type");
      }

      const formData = new FormData();
      formData.append("Image", file);
      formData.append("ImageType", imageTypeId);
      formData.append("isImage", isImageStr);

      const result = await addGallery(formData).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || `${mediaLabel} added successfully`);
        onClose();
      } else {
        handleToast("error", result.message || `Failed to add ${mediaLabel.toLowerCase()}`);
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
      handleToast("error", `An error occurred while adding the ${mediaLabel.toLowerCase()}`);
    }
  };

  return (
    <ModalLayout
      title={`Add ${mediaLabel}`}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">

        {/* Media type selector — Image or Video */}
        <Select
          label="Media Type"
          name="mediaType"
          options={mediaOptions}
          handler={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setIsImageStr(e.target.value)
          }
          defaultValue={mediaOptions.find((o) => o.value === isImageStr)}
        />

        {/* File input changes based on selected media type */}
        {isImage ? (
          <FeatureImageSection
            label="Image"
            OnSetFile={setFile}
            existingImage={item?.image}
            resolution="1920x1080"
          />
        ) : (
          <div className="video-upload-section">
            <label className="video-upload-label">Video</label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) setFile(selected);
              }}
            />
            {file && <p className="video-upload-name">{file.name}</p>}
          </div>
        )}

        <Select
          label="Image Type"
          name="ImageType"
          options={imageTypeOptions}
          handler={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setImageTypeId(e.target.value)
          }
          defaultValue={
            imageTypeId
              ? imageTypeOptions.find((o) => o.value === imageTypeId)
              : undefined
          }
        />

        <Crudbutton
          Title={isLoading ? `Adding...` : `Add ${mediaLabel}`}
          onClick={handleSubmit}
          key="gallery-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};