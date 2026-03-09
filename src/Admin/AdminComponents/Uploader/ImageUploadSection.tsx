import React from "react";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import "./_ImageUploadSection.scss";
import { ImageURL } from "../../../Query/Url/baseURL";

export interface Imageinterface {
  id: string;
  activityId?: string;
  packageId?: string;
  image: string;
  position?: number;
  insertedAt: string;
  isFeatured?: boolean;
}
interface ImageUploadSectionProps {
  uploadedImages: File[];
  setImages: React.Dispatch<React.SetStateAction<File[]>>;
  clickedImages?: Imageinterface[] | undefined;
  resolution?: string;
  label?: string;
  handleFileChange: React.ChangeEventHandler<HTMLInputElement> | undefined;
  handleDeleteClick?: (id: string) => void;
  handleupdateImage?: (id: string) => void;
  handleDragStart?: (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
    isFeatured: string
  ) => void;
  handleDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDrop?: (
    e: React.DragEvent<HTMLDivElement>,
    newIndex: number,
    isFeatured: string
  ) => Promise<void>;
  featured?: "featured" | "Unfeatured";
}

const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  uploadedImages,
  clickedImages,
  handleFileChange,
  label,
  resolution,
  handleDeleteClick,
  handleDragOver,
  handleDragStart,
  handleDrop,
  featured,
}) => {
  const id = Math.random();
  return (
    <div>
      <input
        type="file"
        name="images"
        multiple
        onChange={handleFileChange}
        id={`actual-btn${id}`}
        hidden
      />
      <div className="featureImage-hit-box">
        <div className="featureImage-hit-box--suggested-resolution">
          Recommended Resolution {resolution}
        </div>
        <label
          htmlFor={`actual-btn${id}`}
          className="featureImage-hit-box--label"
        >
          {label}
        </label>
      </div>

      {uploadedImages && uploadedImages.length > 0 ? (
        <div className="images-uploader-main-grid">
          {uploadedImages.map((image, index) => (
            <div key={index} className="images-uploader-imgbox">
              <img
                src={URL.createObjectURL(image)}
                alt={`Image ${index + 1}`}
                className="images-uploader-imgbox--img"
              />

              <div
                className="uploader-deletebtn"
                onClick={() =>
                  handleDeleteClick && handleDeleteClick(image.name)
                }
              >
                <FontAwesomeIcon
                  icon={faClose}
                  style={{
                    fontWeight: "thin",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : clickedImages ? (
        <div className="images-uploader-main-grid">
          {clickedImages.map((item, index) => (
            <div
              key={index}
              className="images-uploader-imgbox"
              draggable={!!handleDragStart}
              onDragStart={(e) =>
                handleDragStart &&
                handleDragStart(e, index, featured ? "featured" : "UnFeatured")
              }
              onDragOver={(e) => handleDragOver && handleDragOver(e)}
              onDrop={(e) =>
                handleDrop && handleDrop(e, index, featured ?? "NotFeatured")
              }
            >
              <img
                src={`${ImageURL}${item.image}`}
                alt={`Image ${index + 1}`}
                className="images-uploader-imgbox--img"
                title={item.id}
              />

              <div className="uploader-deletebtn">
                <FontAwesomeIcon
                  icon={faClose}
                  onClick={() =>
                    handleDeleteClick && handleDeleteClick(item.id)
                  }
                  style={{
                    fontWeight: "thin",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default ImageUploadSection;
