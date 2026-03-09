
export interface MultiSelectOption {
  id: number;
  name: string;
}

interface MultiSelectProps {
  label?: string;
  options: MultiSelectOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  maxHeight?: string;
  placeholder?: string;
}

export const MultiSelect = ({
  label,
  options,
  selectedIds,
  onChange,
  maxHeight = "180px",
  placeholder = "No options available",
}: MultiSelectProps) => {
  const toggle = (id: number) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id]
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "100%" }}>
      {label && (
        <label style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>
          {label}
        </label>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          padding: "0.75rem",
          border: "1px solid #d1d5db",
          borderRadius: "6px",
          background: "#fff",
          maxHeight,
          overflowY: "auto",
        }}
      >
        {options.length === 0 ? (
          <span style={{ fontSize: "13px", color: "#9ca3af" }}>{placeholder}</span>
        ) : (
          options.map((opt) => {
            const selected = selectedIds.includes(opt.id);
            return (
              <div
                key={opt.id}
                onClick={() => toggle(opt.id)}
                style={{
                  padding: "0.3rem 0.75rem",
                  borderRadius: "999px",
                  fontSize: "13px",
                  cursor: "pointer",
                  userSelect: "none",
                  border: selected ? "1px solid #16a34a" : "1px solid #d1d5db",
                  background: selected ? "#dcfce7" : "#f9fafb",
                  color: selected ? "#15803d" : "#374151",
                  fontWeight: selected ? 600 : 400,
                  transition: "all 0.15s ease",
                }}
              >
                {opt.name}
              </div>
            );
          })
        )}
      </div>

      {selectedIds.length > 0 && (
        <span style={{ fontSize: "12px", color: "#6b7280" }}>
          {selectedIds.length} option{selectedIds.length !== 1 ? "s" : ""} selected
        </span>
      )}
    </div>
  );
};