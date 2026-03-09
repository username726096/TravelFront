// SplashScreen.tsx
import "./splash.css"; // add your styles
import logo from "../../../../src/assets/image/journey.png"


export const SplashScreen = () => {
  return (
    <div className="splash-screen">
      <div className="splash-content">
        <img src={logo} alt="Logo" className="splash-logo" />
      </div>
    </div>
  );
};
