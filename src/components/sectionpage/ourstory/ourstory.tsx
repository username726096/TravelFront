import type React from "react";
import { useState, useRef, useEffect } from "react";
import { motion, cubicBezier } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./ourstory.css";
import image1 from "../../../assets/image/ourstorySection/ourstory1.png";
import image2 from "../../../assets/image/ourstorySection/ourstory2.png";
import image3 from "../../../assets/image/ourstorySection/ourstory3.png";
import leftarrow from "../../../assets/icon/blackleftarrow.png";
import rightarrow from "../../../assets/icon/blackrightarrow.png";
import { useAppSelector } from "../../../Query/Store/Store";
import { useRemoveStoryImageMutation, type StoryImageResponse } from "../../../Query/Slice/Story/StorySlice";
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster";
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton";
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton";
import { StoryImageForm } from "../../../Admin/Modals/Story/StoryModal";
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal";
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton";
import { ImageURL } from "../../../Query/Url/baseURL";

const fallbackImages = [
  { id: 1, image: image1, alt: "Mountain camping experience" },
  { id: 2, image: image2, alt: "Sacred valley journey" },
  { id: 3, image: image3, alt: "Cultural exploration" },
];

const getConfig = () => {
  const winW = window.innerWidth;
  let pW, pH, middleRight, backRight, middleWidthPct, middleHeightPct, backWidthPct, backHeightPct, middleTop, backTop;

  if (winW >= 1366) {
    const scaleFactor = 1 + ((winW - 1366) / (1920 - 1366)) * 0.1;
    pW = 600 * scaleFactor;
    pH = 710 * scaleFactor;
    middleTop = pH * 0.04;
    backTop = pH * 0.11;
    middleRight = 150 * scaleFactor;
    backRight = 305 * scaleFactor;
    middleWidthPct = 0.92;
    middleHeightPct = 0.92;
    backWidthPct = 0.82;
    backHeightPct = 0.75;
  } else if (winW >= 766 && winW <= 1024) {
    pW = 420;
    pH = 470;
    middleTop = 20;
    backTop = 60;
    middleRight = 100;
    backRight = 200;
    middleWidthPct = 0.85;
    middleHeightPct = 0.85;
    backWidthPct = 0.75;
    backHeightPct = 0.70;
  } else if (winW <= 765) {
    pW = winW * 0.9;
    pH = pW * 1.1;
    middleTop = 20;
    backTop = 50;
    middleRight = 20;
    backRight = 20;
    middleWidthPct = 0.85;
    middleHeightPct = 0.85;
    backWidthPct = 0.75;
    backHeightPct = 0.70;
  } else {
    pW = 600;
    pH = 669.75;
    middleTop = 25;
    backTop = 75;
    middleRight = 190;
    backRight = 355;
    middleWidthPct = 0.9;
    middleHeightPct = 0.9;
    backWidthPct = 0.8;
    backHeightPct = 0.73;
  }

  const middleWidth = pW * middleWidthPct;
  const middleHeight = pH * middleHeightPct;
  const backWidth = pW * backWidthPct;
  const backHeight = pH * backHeightPct;
  const middleLeft = pW - middleRight - middleWidth;
  const backLeft = pW - backRight - backWidth;

  return {
    front: { left: 0, top: 0, width: pW, height: pH, zIndex: 3, opacity: 1 },
    middle: { left: middleLeft, top: middleTop, width: middleWidth, height: middleHeight, zIndex: 2, opacity: 1 },
    back: { left: backLeft, top: backTop, width: backWidth, height: backHeight, zIndex: 1, opacity: 1 },
  };
};

const normalizeImages = (images: { id: number; image: string; alt: string }[]) => {
  if (images.length === 0) return fallbackImages;
  if (images.length === 1) return [images[0], images[0], images[0]];
  if (images.length === 2) return [images[0], images[1], images[0]];
  return images;
};

interface StoryProps {
  Stories: StoryImageResponse[];
}

export const OurStory: React.FC<StoryProps> = ({ Stories }) => {
  const navigate = useNavigate();
  const [frontIndex, setFrontIndex] = useState(0);
  const [middleIndex, setMiddleIndex] = useState(1);
  const [backIndex, setBackIndex] = useState(2);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [isVisible, setIsVisible] = useState(false);
  const [config, setConfig] = useState(() => getConfig());
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const sectionData = useAppSelector((state) => state.sections);
  const ourStorySection = sectionData.sections.find((x) => x.name === "OurStory");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const { handleToast } = useToaster();
  const [removeStoryImage] = useRemoveStoryImageMutation();

  const handleDeleteImage = async (id: number) => {
    try {
      const result = await removeStoryImage(id).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Image deleted");
      } else {
        handleToast("error", result.message || "Failed to delete");
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred");
    }
  };

  // ✅ Resolve full URL at mapping time — no prefix needed in JSX
const rawImages =
  Stories && Stories.length > 0
    ? Stories.map((exp) => ({
        id: exp.id,
        image: `${ImageURL}/${exp.image}`,  // lowercase .image
        alt: "",
      }))
    : fallbackImages;

  // Always 3 slots; may contain duplicates when < 3 real images
  const storyImages = normalizeImages(rawImages);

  // Controls navigation & delete button visibility
  const uniqueCount = rawImages.length;
  const canNavigate = uniqueCount > 1;

  const getIsUniqueSlot = (slotIndex: number, arrayIndex: number) => {
    if (arrayIndex === 0) return true;
    if (arrayIndex === 1) return storyImages[slotIndex].id !== storyImages[frontIndex].id;
    if (arrayIndex === 2)
      return (
        storyImages[slotIndex].id !== storyImages[frontIndex].id &&
        storyImages[slotIndex].id !== storyImages[middleIndex].id
      );
    return false;
  };

  useEffect(() => {
    const handleResize = () => setConfig(getConfig());
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.3 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault();

  const cardTransition = {
    default: { duration: 0.6, ease: cubicBezier(0.25, 0.46, 0.45, 0.94) },
    zIndex: { duration: 0, delay: 0.1 },
  };

  const rotateNext = () => {
    setFrontIndex(middleIndex);
    setMiddleIndex(backIndex);
    setBackIndex(frontIndex);
  };

  const rotatePrev = () => {
    setFrontIndex(backIndex);
    setMiddleIndex(frontIndex);
    setBackIndex(middleIndex);
  };

  const goToNext = () => {
    if (isAnimating || !canNavigate) return;
    setDirection("next");
    containerRef.current?.classList.add("OS-transitioning");
    setIsAnimating(true);
  };

  const goToPrevious = () => {
    if (isAnimating || !canNavigate) return;
    setDirection("prev");
    containerRef.current?.classList.add("OS-transitioning");
    setIsAnimating(true);
  };

  const handleAnimationComplete = () => {
    if (!isAnimating) return;
    if (direction === "next") rotateNext();
    else rotatePrev();
    setIsAnimating(false);
    containerRef.current?.classList.remove("OS-transitioning");
  };

  const handleDiscoverMoreClick = () => navigate("/gallery");

  return (
    <>
      <section ref={sectionRef} className={`OS-our-story ${isVisible ? "OS-visible" : ""}`}>

        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
          {ourStorySection && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="OS-container">
          <div className="OS-content">
            <div className="OS-image-section" ref={containerRef}>
              <div className="OS-layered-slider">

                {/* Front card */}
                <motion.div
                  className="OS-image-card OS-front-card"
                  variants={{ rest: config.front, next: config.back, prev: config.middle }}
                  animate={isAnimating ? direction : "rest"}
                  transition={cardTransition}
                  key={`front-${storyImages[frontIndex].id}`}
                  drag={canNavigate ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={(_e, info) => {
                    if (isAnimating || !canNavigate) return;
                    const dragThreshold = config.front.width * 0.15;
                    if (info.offset.x > dragThreshold) goToNext();
                    else if (info.offset.x < -dragThreshold) goToPrevious();
                  }}
                  onAnimationComplete={handleAnimationComplete}
                >
                  <div className="OS-image-wrapper">
                    <img
                      src={storyImages[frontIndex].image}
                      alt={storyImages[frontIndex].alt}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </div>
                  <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10, width: "25px", height: "25px" }}>
                    <Deletebutton onClick={() => handleDeleteImage(storyImages[frontIndex].id)} />
                  </div>
                </motion.div>

                {/* Middle card */}
                <motion.div
                  className="OS-image-card OS-middle-card"
                  variants={{ rest: config.middle, next: config.front, prev: config.back }}
                  animate={isAnimating ? direction : "rest"}
                  transition={cardTransition}
                  key={`middle-${storyImages[middleIndex].id}`}
                >
                  {/* ✅ Fixed typo: was $[ instead of ${ */}
                  <img src={storyImages[middleIndex].image} alt="Middle background" draggable={false} />
                  {getIsUniqueSlot(middleIndex, 1) && (
                    <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10, width: "25px", height: "25px" }}>
                      <Deletebutton onClick={() => handleDeleteImage(storyImages[middleIndex].id)} />
                    </div>
                  )}
                </motion.div>

                {/* Back card */}
                <motion.div
                  className="OS-image-card OS-back-card"
                  variants={{ rest: config.back, next: config.middle, prev: config.front }}
                  animate={isAnimating ? direction : "rest"}
                  transition={cardTransition}
                  key={`back-${storyImages[backIndex].id}`}
                >
                  <img src={storyImages[backIndex].image} alt="Back background" draggable={false} />
                  {getIsUniqueSlot(backIndex, 2) && (
                    <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10, width: "25px", height: "25px" }}>
                      <Deletebutton onClick={() => handleDeleteImage(storyImages[backIndex].id)} />
                    </div>
                  )}
                </motion.div>

              </div>

              <div className="OS-button-container OS-button-mobile">
                <button className="OS-discover-btn" onClick={handleDiscoverMoreClick}>
                  DISCOVER MORE
                </button>
              </div>
            </div>

            <div className="OS-text-section">
              <div className="OS-text-content">
                <h2 className="OS-title">{ourStorySection?.text ?? "Our Story"}</h2>
                <p className="OS-description">
                  {ourStorySection?.altText ?? `At Himalayan Journeys, we believe travel should stir the soul...`}
                </p>
                <div className="OS-button-container OS-button-desktop">
                  <button className="OS-discover-btn" onClick={handleDiscoverMoreClick}>
                    DISCOVER MORE
                  </button>
                  {canNavigate && (
                    <div className="OS-navigation">
                      <img src={leftarrow} alt="Previous" className="OS-nav-arrow OS-nav-left" onClick={goToPrevious} />
                      <img src={rightarrow} alt="Next" className="OS-nav-arrow OS-nav-right" onClick={goToNext} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showAddModal && (
        <StoryImageForm onClose={() => setShowAddModal(false)} />
      )}

      {showEditModal && ourStorySection && (
        <SectionForm
          item={ourStorySection as any}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
};