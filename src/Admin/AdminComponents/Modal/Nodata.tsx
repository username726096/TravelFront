import React from "react";
import "./_NoData.scss";
interface Nodataprops {
  children: React.ReactNode;
}

export const Nodata = ({ children }: Nodataprops) => {
  return <div className="nodatawrapper">{children}</div>;
};
