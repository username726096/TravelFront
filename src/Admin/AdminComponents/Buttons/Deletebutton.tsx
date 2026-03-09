import "./_AdminButtons.scss";
import { isAuthenticated } from "../../../Helper/auth";
import Delete from "../../../assets/CRUD/Delete.png"

type PostButtonProps = {
  Title?: string | undefined;
  onClick?: () => void;
  bgColor?: string;
  width?: string;
};

export const Deletebutton = ({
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
          {Title ? Title : <img src={Delete} alt="" />}
        </div>
      </div>
    )
  );
};