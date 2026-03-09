
import whatsappIcon from "../../assets/image/whatsapp/WhatsApp.svg"
import "./whatsapp.css"

export const Whatsapp = () => {
  return (
    <button
      type="button"
      className="Wp-button-wrapper"
      aria-label="WhatsApp"
    >
      <img
        src={whatsappIcon || "/placeholder.svg"}
        alt="WhatsApp"
        className="Wp-button-image"
        draggable={false}
      />
    </button>
  )
}
