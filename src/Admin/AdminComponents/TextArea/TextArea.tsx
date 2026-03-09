import React, { useMemo, useRef } from "react";
import JoditEditor from "jodit-react";
import "./textarea.css";

type TextOutput<T extends Record<string, any>> = {
  target: {
    name: keyof T;
    value: string;
  };
};

type TextAreaProps<T extends Record<string, any> = Record<string, any>> = {
  customStyle?: {
    main?: React.CSSProperties;
    label?: React.CSSProperties;
    input?: React.CSSProperties;
    error?: React.CSSProperties;
  };
  joditHeight?: number;
  /** Human-readable label shown above the field. Falls back to `name` if not provided. */
  label?: string;
  name?: keyof T;
  placeholder: string;
  onChange: (e: TextOutput<T>) => void;
  error?: string;
  readOnly?: boolean;
  required?: boolean;
  defaultValue?: string;
  type: "rich" | "normal";
};

const TextArea = <T extends Record<string, any> = Record<string, any>>({
  customStyle = { main: {}, label: {}, input: {}, error: {} },
  label,
  name,
  joditHeight,
  placeholder,
  onChange,
  error,
  required,
  readOnly,
  defaultValue,
  type,
}: TextAreaProps<T>) => {
  const editorRef = useRef(null);
  const config = useMemo(
    () => ({
      readonly: false,
      height: joditHeight ?? "",
      uploader: {
        insertImageAsBase64URI: true,
      },
    }),
    [joditHeight]
  );

  // Display label > name > nothing
  const displayLabel = label ?? (name ? String(name) : undefined);

  return (
    <div className="textarea" style={customStyle.main}>
      <label
        htmlFor={name as string}
        className="textarea-label"
        style={customStyle.label}
      >
        {displayLabel && `${displayLabel} :`}
        {required && " *"}
      </label>

      {type === "normal" ? (
        <textarea
          className={error ? "textarea-input textarea-error" : "textarea-input"}
          name={name as string}
          placeholder={placeholder}
          onChange={(e) =>
            onChange({
              target: {
                name: e.target.name as keyof T,
                value: e.target.value,
              },
            })
          }
          style={
            customStyle.error && Object.entries(customStyle.error).length === 0
              ? customStyle.input
              : customStyle.error
          }
          required={required}
          readOnly={readOnly}
          value={defaultValue ?? ""}
        />
      ) : (
        <JoditEditor
          config={config}
          className=""
          value={defaultValue ?? ""}
          onChange={(value) =>
            onChange({
              target: {
                name: name ?? ("description" as keyof T),
                value,
              },
            })
          }
          ref={editorRef}
        />
      )}

      {error && <div className="textarea-error--text">{error}</div>}
    </div>
  );
};

export default TextArea;