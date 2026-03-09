/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef } from "react";
import "./_modal.scss";

const ModalLayout = ({
  title,
  onClose,
  children,
  titleStyle,
  isSpecific,
  isConfirmation,
  backdropClick = true,
  dontShowCloseBtn,
  paddingLess = false,
  titleLess = false,
  maxHeight = "80vh",
}: {
  title?: string;
  onClose?: (() => void) | undefined;
  children?: React.ReactNode;
  titleStyle?: any;
  isSpecific?: boolean;
  isConfirmation?: boolean;
  backdropClick?: boolean;
  dontShowCloseBtn?: boolean;
  paddingLess?: boolean;
  titleLess?: boolean;
  maxHeight?: string;
}) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const defaultMaxHeight = maxHeight || "80vh";

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Prevent ALL scroll on the backdrop (area outside the modal card)
  useEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) return;

    const block = (e: Event) => e.preventDefault();

    backdrop.addEventListener("wheel", block, { passive: false });
    backdrop.addEventListener("touchmove", block, { passive: false });

    return () => {
      backdrop.removeEventListener("wheel", block);
      backdrop.removeEventListener("touchmove", block);
    };
  }, []);

  // Allow scroll only inside modal-body, but contain it (no chaining)
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      // Always stop propagation so backdrop never sees this event
      e.stopPropagation();

      const { scrollTop, scrollHeight, clientHeight } = el;
      const atTop = scrollTop === 0 && e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight && e.deltaY > 0;

      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      e.stopPropagation();
      const { scrollTop, scrollHeight, clientHeight } = el;
      const deltaY = touchStartY - e.touches[0].clientY;
      const atTop = scrollTop === 0 && deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight && deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  const handleClick = (e: any) => {
    if (
      e.target.className !== "modal-title--cross__icon fa-regular fa-xmark" &&
      e.target.className !== "modal-background" &&
      e.target.className !== "modal-title--cross"
    ) {
      return;
    }
    e.stopPropagation();
    onClose && onClose();
  };

  return (
    <div
      ref={backdropRef}
      className="modal-background"
      onClick={backdropClick ? handleClick : undefined}
      style={isConfirmation ? { zIndex: 1006 } : {}}
    >
      <div className="modal" style={isConfirmation ? { zIndex: 1006 } : {}}>
        {!titleLess && (
          <div
            className={`modal-title ${isSpecific ? "specific" : "generic"}`}
            style={titleStyle}
          >
            <div className="modal-title--main">{title}</div>
            {dontShowCloseBtn !== true && onClose && (
              <div className="modal-title--cross" onClick={handleClick}>
                X
              </div>
            )}
          </div>
        )}
        <div
          ref={bodyRef}
          className="modal-body"
          style={{
            ...(paddingLess ? { padding: "0" } : {}),
            maxHeight: defaultMaxHeight,
            overflowY: "auto",
            overscrollBehavior: "contain",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default ModalLayout;