import React, { useState, useEffect, useRef } from "react";
import "./_select.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown } from "@fortawesome/free-solid-svg-icons";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  options: Option[];
  value: string | undefined;
  onChange: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({ options, value, onChange }) => {
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);
  useEffect(() => {
    // Set selectedOption when value changes
    const option = options.find((option) => option.value === value);
    setSelectedOption(option || null);
  }, [value, options]);

  const handleOptionClick = (option: Option) => {
    setSelectedOption(option);
    setIsOpen(false);
    onChange(option.value);
  };

  const handleSelectClick = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="custom-select">
      <div
        className={`select-selected ${isOpen ? "select-arrow-active" : ""}`}
        ref={selectRef}
        onClick={handleSelectClick}
      >
        <div>{selectedOption ? selectedOption.label : "Select Type"}</div>
        <div className="select-arrow">
          <FontAwesomeIcon icon={faCaretDown} />
        </div>
      </div>
      <div className={`select-items ${isOpen ? "" : "select-hide"}`}>
        {isOpen &&
          options.map((option, index) => (
            <div key={index} onClick={() => handleOptionClick(option)}>
              {option.label}
            </div>
          ))}
      </div>
      {/* <select style={{ display: "none" }}>
        {options.map((option, index) => (
          <option key={index} value={option.value}>
            {option.label}
          </option>
        ))}
      </select> */}
    </div>
  );
};

export default Select;
