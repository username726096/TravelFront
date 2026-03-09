import "./_AdminButtons.scss";
import add from "../../../assets/CRUD/Edit.png"
import { isAuthenticated } from "../../../Helper/auth";

interface UpdateBtnProps {
  Title?: string;
  onClick?: () => void;
}

const UpdateButton = ({ Title, onClick }: UpdateBtnProps) => {
  return (
    isAuthenticated() && (
      <div
        className="adminBtn--Updatebutton cursor-pointer"
        onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      >
        <div className="adminBtn--Updatebutton--title">
          {Title ? Title : <img src={add} alt="" />}
        </div>
      </div>
    )
  );
};

export default UpdateButton;