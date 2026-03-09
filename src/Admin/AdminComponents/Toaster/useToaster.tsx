import { useSnackbar } from "notistack";
import useWindowDimensions from "./useWindowDimension";

export type toastType = "success" | "error" | "info";

const useToaster = () => {
  const { width } = useWindowDimensions();
  const { enqueueSnackbar } = useSnackbar(); // ← get it from the hook

  const handleToast = (type: toastType, message: string) => {
    if (width < 600) {
      return enqueueSnackbar(message, {
        transitionDuration: 2000,
        style: { maxWidth: "50%", marginLeft: "30%" },
        variant: type,
      });
    } else if (width < 800) {
      return enqueueSnackbar(message, {
        transitionDuration: 2000,
        style: { maxWidth: "50%", marginLeft: "40%" },
        variant: type,
      });
    } else {
      return enqueueSnackbar(message, {
        transitionDuration: 2000,
        anchorOrigin: { vertical: "top", horizontal: "right" },
        style: { maxWidth: "50%" },
        variant: type,
      });
    }
  };

  return { handleToast };
};

export default useToaster;