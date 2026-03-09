import { useState } from "react";
import { Crudbutton } from "../../AdminComponents/Buttons/Crudbutton";
import Input from "../../AdminComponents/Input/Input";
import ModalLayout from "../../AdminComponents/Modal/ModalLayout";
import { Modelitem } from "../../AdminComponents/Modal/Modelitem";
import FeatureImageSection from "../../AdminComponents/Uploader/FeatureImageSection";
import { useForm } from "../../AdminComponents/useForm";
import TextArea from "../../AdminComponents/TextArea/TextArea";
import useToaster from "../../AdminComponents/Toaster/useToaster";
import {
  useAddPackageMutation,
  useUpdatePackageMutation,
  type PackageGetByIdDTO,
} from "../../../Query/Slice/Package/PackageSlice";
import Select from "../../AdminComponents/Input/Select";
import { useAppSelector } from "../../../Query/Store/Store";
import { MultiSelect } from "../../AdminComponents/Input/MultiSelect";

interface PackageFormProps {
  onClose: () => void;
  item?: PackageGetByIdDTO;
}

const isForeignOptions = [
  { key: "Domestic", value: "false" },
  { key: "Foreign",  value: "true"  },
];

/** Back-calculate the discount % from stored price & discountedprice */
const toDiscountPct = (price?: number, discountedprice?: number): string => {
  if (!price || !discountedprice || discountedprice >= price) return "";
  return (((price - discountedprice) / price) * 100).toFixed(2);
};

export const PackageForm = ({ onClose, item }: PackageFormProps) => {
  const isUpdate = !!item;

  const { handleToast } = useToaster();
  const [addPackage,    { isLoading: isAdding   }] = useAddPackageMutation();
  const [updatePackage, { isLoading: isUpdating }] = useUpdatePackageMutation();
  const isLoading = isAdding || isUpdating;

  const [image, setFeatureImage] = useState<File | undefined>();

  const tourTypes = useAppSelector((state) => state.package.TourType);
  const tourTypeOptions = tourTypes.map((type) => ({
    key:   type.title,
    value: type.id.toString(),
  }));

  const [selectedTourTypeId, setSelectedTourTypeId] = useState<string>(
    item?.tour_type?.toString() ?? ""
  );
  const [selectedIsForegn, setSelectedIsForegn] = useState<string>(
    item?.isforeign?.toString() ?? "false"
  );

  const Experiences = useAppSelector((state) => state.experience.Experiences);
  const [selectedExperienceIds, setSelectedExperienceIds] = useState<number[]>(
    item?.experiences?.map((e) => e.id) ?? []
  );

  const { states, handleChange, errors, isFormValid } = useForm({
    initialValues: {
      Name:                           item?.name                              ?? "",
      destination:                    item?.destination                       ?? "",
      subtext:                        item?.subtext                           ?? "",
      Start_location:                 item?.start_location                    ?? "",
      end_location:                   item?.end_location                      ?? "",
      Duration:                       item?.duration                          ?? "",
      theme:                          item?.theme                             ?? "",
      language:                       item?.language                          ?? "",
      Group_Size:                     item?.group_Size                        ?? "",
      Age_Group:                      item?.age_Group                         ?? "",
      Price:                          item?.price?.toString()                 ?? "",
      // Store as percentage string; back-calculate from existing price data on edit
      discountPct:                    toDiscountPct(item?.price, item?.discountedprice),
      Duration_details:               item?.duration_details                  ?? "",
      Duration_details_with_location: item?.duration_details_with_location    ?? "",
      // Store as YYYY-MM-DD string for the date input
      Valid_till:                     item?.valid_till
                                        ? new Date(item.valid_till).toISOString().split("T")[0]
                                        : "",
    },
  });

  const handleSubmit = async () => {
    try {
      if (!isUpdate && !image) {
        return handleToast("error", "Please select an image");
      }

      if (image && image.size > 3 * 1024 * 1024) {
        return handleToast("error", "Image too large. Maximum size is 3MB");
      }

      if (!isFormValid()) {
        return handleToast("error", Object.values(errors)[0]);
      }

      // Discount percentage validation
      const price = parseFloat(states.Price);
      const discountPct = states.discountPct ? parseFloat(states.discountPct) : NaN;

      if (states.discountPct && !isNaN(discountPct) && (discountPct <= 0 || discountPct >= 100)) {
        return handleToast("error", "Discount percentage must be between 1 and 99");
      }

      // Derive the actual discounted price from the percentage
      const calculatedDiscountedPrice =
        states.discountPct && !isNaN(discountPct) && !isNaN(price)
          ? (price - (price * discountPct) / 100).toFixed(2)
          : null;

      const formData = new FormData();

      if (isUpdate) {
        // UpdatePackageDto — snake_case keys
        formData.append("id",                              item.id.toString());
        formData.append("name",                            states.Name);
        formData.append("destination",                     states.destination);
        formData.append("subtext",                         states.subtext);
        formData.append("Start_location",                  states.Start_location);
        formData.append("end_location",                    states.end_location);
        formData.append("isforeign",                       selectedIsForegn);
        formData.append("tour_type",                       selectedTourTypeId);
        formData.append("Duration",                        states.Duration);
        formData.append("theme",                           states.theme);
        formData.append("language",                        states.language);
        formData.append("Group_Size",                      states.Group_Size);
        formData.append("Age_Group",                       states.Age_Group);
        formData.append("Price",                           states.Price);
        if (calculatedDiscountedPrice !== null) {
          formData.append("discountedprice", calculatedDiscountedPrice);
        }
        formData.append("Duration_details",                states.Duration_details);
        formData.append("Duration_details_with_location",  states.Duration_details_with_location);
        if (states.Valid_till) formData.append("Valid_till", states.Valid_till);
        if (image) formData.append("FeatureImage", image);
        selectedExperienceIds.forEach((id) =>
          formData.append("IncludedExperienceIds", id.toString())
        );

        const result = await updatePackage(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Package updated successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to update package");
        }
      } else {
        formData.append("Name",                            states.Name);
        formData.append("Destination",                     states.destination);
        formData.append("Subtext",                         states.subtext);
        formData.append("StartLocation",                   states.Start_location);
        formData.append("EndLocation",                     states.end_location);
        formData.append("IsForeign",                       selectedIsForegn);
        formData.append("TourType",                        selectedTourTypeId);
        formData.append("Duration",                        states.Duration);
        formData.append("Theme",                           states.theme);
        formData.append("Language",                        states.language);
        formData.append("GroupSize",                       states.Group_Size);
        formData.append("AgeGroup",                        states.Age_Group);
        formData.append("Price",                           states.Price);
        if (calculatedDiscountedPrice !== null) {
          formData.append("DiscountedPrice", calculatedDiscountedPrice);
        }
        formData.append("DurationDetails",                 states.Duration_details);
        formData.append("DurationDetailsWithLocation",     states.Duration_details_with_location);
        formData.append("isActive",                        "true");
        if (states.Valid_till) formData.append("ValidTill", states.Valid_till);
        if (image) formData.append("FeatureImage", image);
        selectedExperienceIds.forEach((id) =>
          formData.append("IncludedExperienceIds", id.toString())
        );

        const result = await addPackage(formData).unwrap();
        if (result.statusCode === 200) {
          handleToast("success", result.message || "Package added successfully");
          onClose();
        } else {
          handleToast("error", result.message || "Failed to add package");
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
      handleToast("error", `An error occurred while ${isUpdate ? "updating" : "adding"} the package`);
    }
  };

  // Preview the calculated discounted price in real time
  const priceNum = parseFloat(states.Price);
  const pctNum   = parseFloat(states.discountPct);
  const previewDiscountedPrice =
    !isNaN(priceNum) && !isNaN(pctNum) && pctNum > 0 && pctNum < 100
      ? (priceNum - (priceNum * pctNum) / 100).toFixed(2)
      : null;

  return (
    <ModalLayout
      title={isUpdate ? "Update Package" : "Add Package"}
      isSpecific
      onClose={onClose}
    >
      <Modelitem direction="column">
        <FeatureImageSection
          label="Package Image"
          OnSetFile={setFeatureImage}
          existingImage={item?.featureImage}
          resolution="1920x1080"
        />

        <Input
          label="Name"
          type="text"
          name="Name"
          defaultValue={states.Name}
          onChange={handleChange}
          placeholder="Enter package name"
          error={errors.Name}
        />

        <Input
          label="Destination"
          type="text"
          name="destination"
          defaultValue={states.destination}
          onChange={handleChange}
          placeholder="Enter destination"
          error={errors.destination}
        />

        <Input
          label="Start Location"
          type="text"
          name="Start_location"
          defaultValue={states.Start_location}
          onChange={handleChange}
          placeholder="Enter start location"
          error={errors.Start_location}
        />

        <Input
          label="End Location"
          type="text"
          name="end_location"
          defaultValue={states.end_location}
          onChange={handleChange}
          placeholder="Enter end location"
          error={errors.end_location}
        />

        <Input
          label="Duration"
          type="text"
          name="Duration"
          defaultValue={states.Duration}
          onChange={handleChange}
          placeholder="e.g. x Days"
          error={errors.Duration}
        />

        <Input
          label="Theme"
          type="text"
          name="theme"
          defaultValue={states.theme}
          onChange={handleChange}
          placeholder="Enter theme"
          error={errors.theme}
        />

        <Input
          label="Language"
          type="text"
          name="language"
          defaultValue={states.language}
          onChange={handleChange}
          placeholder="Enter language"
          error={errors.language}
        />

        <Input
          label="Group Size"
          type="text"
          name="Group_Size"
          defaultValue={states.Group_Size}
          onChange={handleChange}
          placeholder="e.g. 2-15"
          error={errors.Group_Size}
        />

        <Input
          label="Age Group"
          type="text"
          name="Age_Group"
          defaultValue={states.Age_Group}
          onChange={handleChange}
          placeholder="e.g. 18-60"
          error={errors.Age_Group}
        />

        <Input
          label="Price"
          type="number"
          name="Price"
          defaultValue={states.Price}
          onChange={handleChange}
          placeholder="Enter price"
          error={errors.Price}
        />

        <Input
          label={`Discount % (optional)${previewDiscountedPrice ? ` — discounted price: ${previewDiscountedPrice}` : ""}`}
          type="number"
          name="discountPct"
          defaultValue={states.discountPct}
          onChange={handleChange}
          placeholder="e.g. 10 for 10% off (optional)"
          error={errors.discountPct}
        />

        <Input
          label="Valid Till"
          type="date"
          name="Valid_till"
          defaultValue={states.Valid_till}
          onChange={handleChange}
          placeholder="Select validity date (optional)"
          error={errors.Valid_till}
        />

        <Select
          label="Tour Type"
          name="tour_type"
          options={tourTypeOptions}
          handler={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setSelectedTourTypeId(e.target.value)
          }
          defaultValue={
            selectedTourTypeId
              ? tourTypeOptions.find((o) => o.value === selectedTourTypeId)
              : undefined
          }
        />

        <Select
          label="Package Type"
          name="isforeign"
          options={isForeignOptions}
          handler={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setSelectedIsForegn(e.target.value)
          }
          defaultValue={isForeignOptions.find((o) => o.value === selectedIsForegn)}
        />

        <TextArea
          label="Description"
          name="subtext"
          onChange={handleChange}
          type="normal"
          defaultValue={states.subtext}
          placeholder="Enter package description"
          error={errors.subtext}
        />

        <TextArea
          label="Duration Details"
          name="Duration_details"
          onChange={handleChange}
          type="normal"
          defaultValue={states.Duration_details}
          placeholder="e.g. 7 Days / 6 Nights"
          error={errors.Duration_details}
        />

        <TextArea
          label="Duration Breakdown"
          name="Duration_details_with_location"
          onChange={handleChange}
          type="normal"
          defaultValue={states.Duration_details_with_location}
          placeholder="e.g. 2N Pattaya + 2N Bangkok"
          error={errors.Duration_details_with_location}
        />

        <MultiSelect
          label="Included Experiences"
          options={Experiences.map((e) => ({ id: e.id, name: e.title ?? "" }))}
          selectedIds={selectedExperienceIds}
          onChange={setSelectedExperienceIds}
          placeholder="No experiences available"
        />

        <Crudbutton
          Title={isLoading ? (isUpdate ? "Updating..." : "Adding...") : (isUpdate ? "Update Package" : "Add Package")}
          onClick={handleSubmit}
          key="package-submit"
          bgColor="green"
        />
      </Modelitem>
    </ModalLayout>
  );
};