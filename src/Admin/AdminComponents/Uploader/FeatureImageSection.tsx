import React from "react";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import "./_FeatureImageSection.scss";
import { ImageURL } from "../../../Query/Url/baseURL";

const VIDEO_EXTENSIONS = [".mp4", ".mov", ".avi", ".mkv", ".webm", ".flv", ".wmv"];

const isVideoFile = (filename: string) =>
  VIDEO_EXTENSIONS.some((ext) => filename.toLowerCase().endsWith(ext));

const FeatureImageSection = ({
  OnSetFile,
  onRemove,
  onIsImageChange,
  existingImage,
  isRemove = true,
  label = "Upload Image",
  resolution = "1920x1080",
}: {
  OnSetFile: (file: File | undefined) => void;
  onRemove?: () => void;
  onIsImageChange?: (isImage: boolean) => void;
  existingImage?: string;
  isRemove?: boolean;
  resolution?: string;
  label?: string;
}) => {
  const [selectedFile, setSelectedFile] = React.useState<File | undefined>();
  const [existingRemoved, setExistingRemoved] = React.useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles[0]) {
      const selectedImage = selectedFiles[0];
      setSelectedFile(selectedImage);
      setExistingRemoved(false);
      OnSetFile(selectedImage);

      // determine isImage based on file extension
      const isImage = !isVideoFile(selectedImage.name);
      onIsImageChange?.(isImage);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedFile(undefined);
    setExistingRemoved(true);
    OnSetFile(undefined);
    onRemove?.();
  };

  const displayImage = selectedFile
    ? URL.createObjectURL(selectedFile)
    : existingImage && !existingRemoved
    ? `${ImageURL}/${existingImage}`
    : null;

  const isVideo = selectedFile
    ? isVideoFile(selectedFile.name)
    : existingImage && !existingRemoved
    ? isVideoFile(existingImage)
    : false;

  return (
    <div>
      <input
        type="file"
        name="images"
        accept="image/*,video/*"
        onChange={handleFileChange}
        id="feature-image-btn"
        hidden
      />
      <div className="featureImage-hit-box">
        <div className="featureImage-hit-box--suggested-resolution">
          Recommended Resolution {resolution}
        </div>
        <label htmlFor="feature-image-btn" className="featureImage-hit-box--label">
          {label}
        </label>
      </div>

      {displayImage && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>
          <div style={{ paddingBlock: "1rem", position: "relative" }}>
            {isVideo ? (
              <video
                src={displayImage}
                className="Featuring--display"
                controls
                muted
              />
            ) : (
              <img
                src={displayImage}
                alt="feature"
                className="Featuring--display"
              />
            )}

            {isRemove && (
              <div
                style={{
                  position: "absolute",
                  top: "0.5rem",
                  right: "0.2rem",
                  cursor: "pointer",
                  background: "rgba(186, 33, 41, 0.886)",
                  color: "white",
                  paddingInline: "0.25rem",
                  paddingBlock: "0.1rem",
                  borderRadius: "50%",
                  fontSize: "0.8rem",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
                onClick={handleDelete}
              >
                <FontAwesomeIcon icon={faClose} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FeatureImageSection;