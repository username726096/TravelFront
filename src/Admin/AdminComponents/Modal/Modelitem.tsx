import React from "react";
import "./_Modelitem.scss";

interface ModelitemProps {
  children: React.ReactNode;
  direction: "row" | "column";
}

export const Modelitem = ({ children, direction = "row" }: ModelitemProps) => {
  const flexDirectionStyle =
    direction === "column"
      ? "Admin-Model-item-flexer-col"
      : "Admin-Model-item-flexer-default";

  return <div className={flexDirectionStyle}>{children}</div>;
};
