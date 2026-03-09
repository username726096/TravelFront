import React, { useEffect } from "react";
import { isAuthenticated } from "../../Helper/auth";

interface JumperProps {
  children: React.ReactNode;
}
const Jumper = ({ children }: JumperProps) => {
  useEffect(() => {
    if (isAuthenticated()) {
      window.location.href = "/";
    }
  }, []);
  return !isAuthenticated() ? <>{children}</> : <></>;
};

export default Jumper;
