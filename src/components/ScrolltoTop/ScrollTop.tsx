import { useEffect, useState } from "react";
import scrolltop from "./scroll-top.svg";
import "./ScrollTop.css"

export const ScrollTop = () =>{

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 100) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);

    return () => {
      window.removeEventListener("scroll", toggleVisibility);
    };
  }, []);


    return(
<>
             {isVisible && (
          <div
            className="Footer-scrolltop"
            onClick={scrollToTop}
          >
            <img
              src={scrolltop}
              alt=""
              className="Footer-scrolltop-img"
                    
            />
          </div>
        )}
</>

    )
} 