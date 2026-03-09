import React, { useState } from "react";

import "./input.css";
const Input = ({
  customStyle,
  type,
  placeholder,
  onChange,
  onBlur,
  error,
  required,
  readOnly,
  defaultValue,
  label,
  name,
  disabled,
  id,
  options,
}: {
  customStyle?: {
    main?: React.CSSProperties;
    input?: React.CSSProperties;
    label?: React.CSSProperties;
  };

  type?: React.HTMLInputTypeAttribute;
  placeholder?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange?: (e: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onBlur?: (e: any) => void;
  error?: string;
  required?: boolean;
  readOnly?: boolean;

  defaultValue: string | number | undefined;

  label: string;
  name: string;
  id?: string;

  disabled?: boolean;
  options?: { value: string | number; label: string }[];
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div style={customStyle?.main} className="input">
      <label htmlFor={name} style={customStyle?.label} className="input-label">
        {label && `${label} `}{" "}
        {required && <span style={{ color: "#ed1820" }}>*</span>}
      </label>
      <div className="input-container">
        {type === "select" ? (

            <select
            name={name}
            id={id ?? name}
            className={!error ? "input-input" : "input-input input-error"}
            onChange={onChange}
            required={required}
            disabled={disabled}
            value={defaultValue}
            style={customStyle?.input}
          >
            <option value="" disabled>
              {placeholder || "Select an option"}
            </option>
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>




        ):
        <input
          name={name}
          id={id ?? name}
          className={
            !error
              ? type !== "color"
                ? "input-input"
                : "input-input input-color "
              : "input-input input-error"
          }
          placeholder={placeholder}
          type={
            type === "password" ? (showPassword ? "text" : "password") : type
          }
          onChange={onChange}
          required={required ? true : false}
          readOnly={readOnly ? true : false}
          disabled={disabled}
          onBlur={onBlur}
          value={defaultValue ?? ""}
          style={customStyle?.input}
        />
        }
        {type === "password" && (
          <i
            className={
              showPassword
                ? "input-input--eye fa-regular fa-eye"
                : "input-input--eye fa-regular fa-eye-slash"
            }
            onClick={() => setShowPassword((prev) => !prev)}
          />
        )}
      
      </div>
      <div className="input-error--text">{error ? error : ""}</div>
    </div>
  );
};

export default Input;
