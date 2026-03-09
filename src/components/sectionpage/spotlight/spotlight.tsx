import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, cubicBezier } from "framer-motion";
import "./spotlight.css";

import backgroundlife from "../../../assets/image/spotlightSection/backgroundlife.png";
import rightarrow from "../../../assets/icon/blackrightarrow.png";
import leftarrow from "../../../assets/icon/blackleftarrow.png";
import { useAppSelector } from "../../../Query/Store/Store";
import type { LifeStyleResponse } from "../../../Query/Slice/LifeStyle/LifeStyleSlice";
import { useRemoveLifeStyleMutation } from "../../../Query/Slice/LifeStyle/LifeStyleSlice";
import { ImageURL } from "../../../Query/Url/baseURL";
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton";
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton";
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton";
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal";
import { LifeStyleForm } from "../../../Admin/Modals/LifeStyle/LifeStyleModal";
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster";

// Framer Motion Variants
const slideVariants = {
  initial: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    scale: 0.9,
    zIndex: 2,
    opacity: 0.8,
  }),
  animate: (direction: number) => ({
    x: 0,
    scale: direction === 0 ? 1 : 0.9,
    zIndex: direction === 0 ? 3 : 2,
    opacity: direction === 0 ? 1 : 0.8,
  }),
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    scale: 0.9,
    zIndex: 1,
    opacity: 0,
  }),
  transition: { duration: 0.6, ease: cubicBezier(0.25, 0.46, 0.45, 0.94) },
};

interface LifeStyleProp {
  lifeStyles?: LifeStyleResponse[];
}

export const LifestylesSpotlights: React.FC<LifeStyleProp> = ({ lifeStyles = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [_direction, setDirection] = useState(0);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedForEdit, setSelectedForEdit] = useState<LifeStyleResponse | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const { handleToast } = useToaster();
  const [removeLifeStyle] = useRemoveLifeStyleMutation();

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const Data = useAppSelector((state) => state.sections);
  const LifeStyle = Data?.sections?.find((x) => x.name === "LifestylesSpotlights");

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

  // Keep currentIndex in bounds if items are deleted
  useEffect(() => {
    if (lifeStyles.length > 0 && currentIndex >= lifeStyles.length) {
      setCurrentIndex(lifeStyles.length - 1);
    }
  }, [lifeStyles.length, currentIndex]);

  const goToPrevious = () => {
    if (!lifeStyles.length) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? lifeStyles.length - 1 : prev - 1));
  };

  const goToNext = () => {
    if (!lifeStyles.length) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev === lifeStyles.length - 1 ? 0 : prev + 1));
  };

  const goToSlide = (index: number) => {
    if (!lifeStyles.length) return;
    if (index !== currentIndex) {
      setDirection(index > currentIndex ? 1 : -1);
      setCurrentIndex(index);
    }
  };

  const handleDelete = async (item: LifeStyleResponse) => {
    try {

      const result = await removeLifeStyle(item.id).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Lifestyle deleted successfully");
      } else {
        handleToast("error", result.message || "Failed to delete lifestyle");
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting");
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => (touchStartX.current = e.targetTouches[0].clientX);
  const handleTouchMove = (e: React.TouchEvent) => (touchEndX.current = e.targetTouches[0].clientX);
  const handleTouchEnd = () => {
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) goToNext();
    else if (distance < -50) goToPrevious();
  };

  const currentItem = lifeStyles[currentIndex] || {};
  const prevIndex = currentIndex === 0 ? lifeStyles.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex === lifeStyles.length - 1 ? 0 : currentIndex + 1;
  const prevItem = lifeStyles[prevIndex] || {};
  const nextItem = lifeStyles[nextIndex] || {};

  return (
    <>
      <section ref={sectionRef} className={`LS-lifestyles-spotlights ${isVisible ? "LS-visible" : ""}`}>

        <div className="L-admin-controls">
          {LifeStyle && (
            <UpdateButton onClick={() => setShowSectionModal(true)} />
          )}
          <Crudbutton onClick={() => setShowAddModal(true)} />
        </div>

        <div className="LS-container">
          <div className="LS-header">
            <h2 className="LS-title">{LifeStyle?.text || "Spotlights"}</h2>
            <p className="LS-description">{LifeStyle?.altText || ""}</p>
          </div>

          <div
            className="LS-carousel-section"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="LS-carousel-container">
              <div className="LS-background-card">
                <img src={backgroundlife} alt="Background" className="LS-background-image" draggable={false} />
              </div>

              <AnimatePresence initial={false} custom={-1}>
                <motion.div
                  key={prevIndex}
                  className="LS-left-content"
                  custom={-1}
                  variants={slideVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={slideVariants.transition}
                >
                  <div className="LS-left-image-container">
                    <div className="LS-left-image-wrapper">
                      <img
                        src={prevItem.image ? `${ImageURL}/${prevItem.image}` : "/placeholder.png"}
                        alt={prevItem.text || ""}
                        draggable={false}
                      />
                    </div>
                  </div>
                  <div className="LS-left-text">
                    <h4 className="LS-left-title">{prevItem.text || ""}</h4>
                    <p className="LS-left-description">{prevItem.subtext || ""}</p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence initial={false} custom={0}>
                <motion.div
                  key={currentIndex}
                  className="LS-main-content"
                  custom={0}
                  variants={slideVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={slideVariants.transition}
                >
                  <div className="LS-main-image-container">
                    <div className="LS-main-image-wrapper">
                      <img
                        src={currentItem.image ? `${ImageURL}/${currentItem.image}` : "/placeholder.png"}
                        alt={currentItem.text || ""}
                        draggable={false}
                      />
                    </div>
                  </div>
                  <div className="LS-main-text">
                            {lifeStyles.length > 0 && (
                              <div className="LS-main-text-buttons">
                    <div className="L-admin-controls">
                      <UpdateButton onClick={() => setSelectedForEdit(currentItem)} />
                      <Deletebutton onClick={() => handleDelete(currentItem)} />
                    </div>
                    </div>
                  )}
                    <h3 className="LS-main-title">{currentItem.text || ""}</h3>
                    <p className="LS-main-description">{currentItem.subtext || ""}</p>
                  </div>

          
                </motion.div>
              </AnimatePresence>

              <AnimatePresence initial={false} custom={1}>
                <motion.div
                  key={nextIndex}
                  className="LS-right-content"
                  custom={1}
                  variants={slideVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={slideVariants.transition}
                >
                  <div className="LS-right-image-container">
                    <div className="LS-right-image-wrapper">
                      <img
                        src={nextItem.image ? `${ImageURL}/${nextItem.image}` : "/placeholder.png"}
                        alt={nextItem.text || ""}
                        draggable={false}
                      />
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="LS-floating-navigation">
                <div className="LS-pagination">
                  {lifeStyles.map((_, index) => (
                    <button
                      key={index}
                      className={`LS-dot ${index === currentIndex ? "LS-active" : ""}`}
                      onClick={() => goToSlide(index)}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
                <div className="LS-arrows">
                  <img src={leftarrow} alt="Previous" className="LS-nav-arrow" onClick={goToPrevious} />
                  <img src={rightarrow} alt="Next" className="LS-nav-arrow" onClick={goToNext} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showSectionModal && LifeStyle && (
        <SectionForm
          item={LifeStyle}
          onClose={() => setShowSectionModal(false)}
        />
      )}

      {showAddModal && (
        <LifeStyleForm
          onClose={() => setShowAddModal(false)}
        />
      )}

      {selectedForEdit && (
        <LifeStyleForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  );
};