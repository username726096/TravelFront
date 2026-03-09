import "./_AdminButtons.scss";
import { isAuthenticated } from "../../../Helper/auth";
import add from "../../../assets/CRUD/Add.png"

type PostButtonProps = {
  Title?: string | undefined;
  onClick?: () => void;
  bgColor?: string;
  width?: string;
};

export const Crudbutton = ({
  Title,
  onClick,
  bgColor,
  width,
}: PostButtonProps) => {
  return (
    isAuthenticated() && (
      <div
        className="adminBtn--Updatebutton cursor-pointer"
        onClick={(e) => { e.stopPropagation(); onClick?.(); }}
        style={{
          background: bgColor,
          width: width,
        }}
      >
        <div className="adminBtn--Updatebutton--title">
          {Title ? Title : <img src={add} alt="" />}
        </div>
      </div>
    )
  );
};