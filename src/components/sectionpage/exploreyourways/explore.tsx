import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./explore.css";

import group from "../../../assets/image/exploreyourwaySection/grouptour.png";
import privatetour from "../../../assets/image/exploreyourwaySection/privatetour.png";
import tailor from "../../../assets/image/exploreyourwaySection/tailormadetour.png";
import one from "../../../assets/image/exploreyourwaySection/first.png";
import two from "../../../assets/image/exploreyourwaySection/two.png";
import three from "../../../assets/image/exploreyourwaySection/three.png";
import type { ExploreResponse } from "../../../Query/Slice/Explore/ExploreSlice";
import { useRemoveExploreMutation } from "../../../Query/Slice/Explore/ExploreSlice";
import { useAppSelector } from "../../../Query/Store/Store";
import { ImageURL } from "../../../Query/Url/baseURL";
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton";
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton";
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton";
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal";
import { ExploreForm } from "../../../Admin/Modals/Explore/ExploreModal";
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster";

const numberImages = [one, two, three];

const getTourAssets = (tourtype: string | null | undefined, title: string | null | undefined) => {
  // Match on tourtype first, fall back to title if tourtype is missing
  const lookup = (tourtype?.toLowerCase() ?? "") || (title?.toLowerCase() ?? "");

  if (lookup.includes("group")) {
    return { fallbackIcon: group, btnClass: "EW-btn-group", path: "/packages?filter=Group" };
  } else if (lookup.includes("private")) {
    return { fallbackIcon: privatetour, btnClass: "EW-btn-private", path: "/packages?filter=Private" };
  } else if (lookup.includes("tailor")) {
    return { fallbackIcon: tailor, btnClass: "EW-btn-tailor", path: "/contact?" };
  }

  return { fallbackIcon: group, btnClass: "EW-btn-group", path: "/packages" };
};

const swipeVariants = {
  enter: (dir: number) => ({
    x: dir === 1 ? 150 : -150,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir === 1 ? -150 : 150,
    opacity: 0,
  }),
};

interface ExploreProp {
  ExploreData: ExploreResponse[];
}

export const ExploreWay: React.FC<ExploreProp> = ({ ExploreData }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [swipeDir, setSwipeDir] = useState(1);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedForEdit, setSelectedForEdit] = useState<ExploreResponse | null>(null);

  const { handleToast } = useToaster();
  const [removeExplore] = useRemoveExploreMutation();

  const Data = useAppSelector((state) => state.sections);
  const Explore = Data?.sections?.find((x) => x.name === "ExploreWay");

  const tourCards = (ExploreData ?? []).map((item, index) => {
    const assets = getTourAssets(item.tourtype, item.title);
    const lookup = (item.tourtype?.toLowerCase() ?? "") || (item.title?.toLowerCase() ?? "");
    return {
      id: item.id.toString(),
      rawItem: item,
      icon: item.image ? `${ImageURL}/${item.image}` : assets.fallbackIcon,
      number: numberImages[index % numberImages.length],
      title: item.title,
      description: item.subtext,
      button: lookup.includes("tailor") ? "CONTACT US" : "VIEW TOURS",
      btnClass: assets.btnClass,
      path: assets.path,
      tourtype: item.tourtype ?? "",
      color: item.color,
    };
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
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

  useEffect(() => {
    if (tourCards.length > 0 && currentIndex >= tourCards.length) {
      setCurrentIndex(tourCards.length - 1);
    }
  }, [tourCards.length, currentIndex]);

  const handleSwipe = (direction: number) => {
    setCurrentIndex((prev) => (prev + direction + tourCards.length) % tourCards.length);
  };

  const handleButtonClick = (path: string) => {
    navigate(`/packages?filter=${path}`);
  };

  const handleDelete = async (id: number) => {
    try {
     
      const result = await removeExplore(id).unwrap();
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Deleted successfully");
      } else {
        handleToast("error", result.message || "Failed to delete");
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting");
    }
  };

  return (
    <>
      <section
        ref={sectionRef}
        className={`EW-explore-way ${isVisible ? "EW-visible" : ""}`}
      >
        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
          {Explore && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="EW-container">
          <div className="EW-grid-layout">
            <div className="EW-title-section">
              <h2 className="EW-title">{Explore?.text ?? ""}</h2>
              <p className="EW-description">{Explore?.altText ?? ""}</p>
            </div>

            {tourCards.length === 0 ? null : isMobile ? (
              <AnimatePresence mode="wait" initial={false} custom={swipeDir}>
                <motion.div
                  key={tourCards[currentIndex].id}
                  className={`EW-tour-card EW-${tourCards[currentIndex].tourtype}-tours`}
                  custom={swipeDir}
                  variants={swipeVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{ backgroundColor: tourCards[currentIndex].color }}
                  transition={{ duration: 0.4 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_e, info) => {
                    if (info.offset.x < -50) { setSwipeDir(1); handleSwipe(1); }
                    else if (info.offset.x > 50) { setSwipeDir(-1); handleSwipe(-1); }
                  }}
                >
                  <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}>
                    <UpdateButton onClick={() => setSelectedForEdit(tourCards[currentIndex].rawItem)} />
                    <Deletebutton onClick={() => handleDelete(tourCards[currentIndex].rawItem.id)} />
                  </div>

                  <div className="EW-card-header">
                    <div className="EW-icon-container">
                      <img src={tourCards[currentIndex].icon} alt="Icon" className="EW-tour-icon" />
                    </div>
                    <div className="EW-number">
                      <img src={tourCards[currentIndex].number} alt="number" className="EW-number-icon" />
                    </div>
                  </div>
                  <div className="EW-card-content">
                    <h3 className="EW-card-title">{tourCards[currentIndex].title}</h3>
                    <p className="EW-card-description">{tourCards[currentIndex].description}</p>
                    <button
                      className={`EW-btn ${tourCards[currentIndex].btnClass}`}
                      onClick={() => handleButtonClick(tourCards[currentIndex].path)}
                    >
                      {tourCards[currentIndex].button}
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            ) : (
              <>
                {tourCards.map((card, index) => (
                  <div
                    key={card.id}
                    className={`EW-tour-card EW-${card.tourtype}-tours`}
                    style={{ backgroundColor: card.color, position: "relative" }}
                  >
                    <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}>
                      <UpdateButton onClick={() => setSelectedForEdit(card.rawItem)} />
                      <Deletebutton onClick={() => handleDelete(card.rawItem.id)} />
                    </div>

                    <div className="EW-card-header">
                      <div className="EW-icon-container">
                        <img src={card.icon} alt={`${card.title} icon`} className="EW-tour-icon" />
                      </div>
                      <div className="EW-number">
                        <img src={card.number} alt={`number ${index + 1}`} className="EW-number-icon" />
                      </div>
                    </div>
                    <div className="EW-card-content">
                      <h3 className="EW-card-title">{card.title}</h3>
                      <p className="EW-card-description">{card.description}</p>
                      <button
                        className={`EW-btn ${card.btnClass}`}
                        onClick={() => handleButtonClick(card.tourtype)}
                      >
                        {card.button}
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            <div className="EW-image-section">
              <div className="EW-image-container">
                <img
                  src={Explore?.imageUrl ? `${ImageURL}/${Explore.imageUrl}` : ""}
                  alt="Mountain landscape"
                  className="EW-landscape-image"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="EW-bottom-space"></div>
      </section>

      {showAddModal && (
        <ExploreForm onClose={() => setShowAddModal(false)} />
      )}

      {showEditModal && Explore && (
        <SectionForm
          item={Explore as any}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {selectedForEdit && (
        <ExploreForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  );
};