import React from "react";
import "./_select.scss";
const Select = ({
  options,
  handler,
  required,
  customStyle,
  width,
  label,
  name,
  defaultValue,
  disabled,
  error,
}: {
  options:
    | {
        key: string;
        value: string;
        disabled?: boolean;
      }[]
    | [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handler: any;
  required?: boolean;
  customStyle?: React.CSSProperties;
  width?: string;
  label: string;
  name: string;
  defaultValue?: {
    key: string;
    value: string;
    disabled?: boolean;
  };
  disabled?: boolean;
  error?: string;
}) => {
  return (
    <div
      className={`select ${label ? "labeled" : ""}`}
      style={{ width: width ? width : "auto" }}
    >
      {label && (
        <label htmlFor={name}>
          {label}: {required && "*"}
        </label>
      )}
      <select
        className={!error ? "select-select" : "select-select select-error"}
        name={name}
        id={name}
        onChange={handler}
        defaultValue={defaultValue ? defaultValue.value : "Select an option"}
        disabled={disabled}
        style={customStyle}
      >
        {!defaultValue && (
          <option value={"Select an option"} disabled={false}>
            {"Select an option"}
          </option>
        )}
        {options.map((item, index) => (
          <option
            key={index}
            value={item.value ? item.value : item.key}
            disabled={item.disabled ? item.disabled : undefined}
          >
            {item.key}
          </option>
        ))}
      </select>
      <div className="select-error--text">{error ? error : ""}</div>
    </div>
  );
};

export default Select;
