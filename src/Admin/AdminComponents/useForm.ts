import { useEffect, useMemo, useState } from "react";

export type TextOutput = {
  target: {
    name: string;
    value: string;
  };
};
type ValidationRule<T> = (
  value: T,
  formValues?: FormValues
) => string | undefined;

type ValidationRules<T extends FormValues> = {
  [key in keyof T]?: ValidationRule<T[keyof T]>;
};

type FormValues = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export type Errors<T extends FormValues> = {
  [key in keyof T]?: string;
};

export interface UseFormProps<T extends FormValues> {
  initialValues: T;
  validationRules?: ValidationRules<T>;
  onSubmit?: (values: T) => void;
}

const getDefaultValidationRule = <T extends FormValues>(
  fieldName: keyof T
): ValidationRule<T[keyof T]> => {
  switch (fieldName) {
    case "firstName":
    case "lastName":
    case "fullName":
      return (value: string) => (value ? undefined : "Full name is required!");
    case "phoneNumber":
      return (value: string) =>
        value
          ? /^9\d{9}$/.test(value)
            ? undefined
            : "Phone Number must be valid 10 digit!"
          : "Phone Number is required!";
    case "price":
      return (value: string) =>
        value
          ? !isNaN(parseInt(value))
            ? parseInt(value) >= 0
              ? undefined
              : "Price cannot be negative"
            : "Price must be number"
          : "Price is required!";

    case "password":
    case "currentPassword":
    case "newPassword":
      return (value: string) => (value ? undefined : "Password is required!");
    case "confirmPassword":
      return (value: string, formValues: FormValues = {}) =>
        value
          ? value === formValues.newPassword
            ? undefined
            : "Password doesn't match!"
          : "Confirm password is required!";
    case "email":
      return (value: string) =>
        value
          ? /^\S+@\S+\.\S+$/.test(value)
            ? undefined
            : "Email must be valid"
          : "Email is required!";
    case "cemail":
      return (value: string) =>
        value
          ? /^\S+@\S+\.\S+$/.test(value)
            ? undefined
            : "Email must be valid"
          : "Email is required!";
    case "detailAddress":
      return (value: string) => (value ? undefined : "Address is required!");
    case "otp1":
    case "otp2":
    case "otp3":
    case "isAdmin":
      return () => undefined;
    case "otp4":
      return (value: string) => (value ? undefined : "OTP is required!");
    case "count":
      return (value: number) =>
        value !== undefined || null ? undefined : "OTP is required!";

    default:
      return (value: T[keyof T]) =>
        value ? undefined : `${String(fieldName)} is required!`;
  }
};

export const useForm = <T extends FormValues>({
  initialValues,
  validationRules = {},
  onSubmit = () => {},
}: UseFormProps<T>) => {
  const init = useMemo(() => initialValues, []);
  const [values, setValues] = useState<T>(init);
  useEffect(() => {
    setValues(init);
  }, [init]);
  const [errors, setErrors] = useState<Errors<T>>({});

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const validate = (fieldName: keyof T, value: any) => {
    const validationRule =
      validationRules[fieldName] || getDefaultValidationRule(fieldName);
    const error = validationRule(value, values);
    return error;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement> | TextOutput
  ) => {
    const { name, value } = e.target;
    setValues((prevState) => ({ ...prevState, [name]: value }));
    const error = validate(name as keyof T, value);
    setErrors((prevState) => ({
      ...prevState,
      [name]: error,
    }));
  };
const handleChangeManual = (name: keyof T, value: T[keyof T]) => {
  setValues((prevState) => ({ ...prevState, [name]: value }));
  const error = validate(name, value);
  setErrors((prevState) => ({ ...prevState, [name]: error }));
};
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formValid = Object.keys(values).every(
      (fieldName) =>
        validate(fieldName as keyof T, values[fieldName]) === undefined
    );
    if (formValid) {
      onSubmit(values);
    }
  };

  const isFieldValid = (fieldName: keyof T) => {
    const error = validate(fieldName, values[fieldName]);
    return error === undefined;
  };

  const validateAllFields = () => {
    const fieldErrors: Errors<T> = {};

    Object.keys(values).forEach((fieldName) => {
      const error = validate(fieldName as keyof T, values[fieldName]);
      if (error) {
        fieldErrors[fieldName as keyof T] = error;
      }
    });

    setErrors(fieldErrors);
  };

  const isFormValid = () => {
    validateAllFields();

    const hasErrors = Object.keys(values).some((fieldName) => {
      return !isFieldValid(fieldName as keyof T);
    });

    return !hasErrors;
  };
  const resetForm = () => {
    setValues({ ...initialValues });
  };

  return {
    states: values,
    handleChange,
    handleSubmit,
    errors,
    validate: isFieldValid,
    isFormValid,
    resetForm,
    handleChangeManual,
  };
};
