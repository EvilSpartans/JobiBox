import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const OUTPUT_SIZE = 512;

export default function SquareImageCropModal({ imageSrc, onCancel, onConfirm }) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      const view = 280;
      const cover = Math.max(view / img.width, view / img.height);
      setScale(cover);
      setOffset({ x: 0, y: 0 });
      setLoaded(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const size = 280;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, size, size);
    const w = img.width * scale;
    const h = img.height * scale;
    const x = (size - w) / 2 + offset.x;
    const y = (size - h) / 2 + offset.y;
    ctx.drawImage(img, x, y, w, h);
  }, [scale, offset]);

  useEffect(() => {
    if (loaded) draw();
  }, [loaded, draw]);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: offset.x,
      baseY: offset.y,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: dragRef.current.baseX + dx,
      y: dragRef.current.baseY + dy,
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const handleValidate = () => {
    const img = imgRef.current;
    if (!img) return;
    const view = 280;
    const out = document.createElement("canvas");
    out.width = OUTPUT_SIZE;
    out.height = OUTPUT_SIZE;
    const ctx = out.getContext("2d");
    const w = img.width * scale;
    const h = img.height * scale;
    const x = (view - w) / 2 + offset.x;
    const y = (view - h) / 2 + offset.y;
    const ratio = OUTPUT_SIZE / view;
    ctx.drawImage(img, x * ratio, y * ratio, w * ratio, h * ratio);
    out.toBlob(
      (blob) => {
        if (!blob) return;
        onConfirm(new File([blob], "cv-avatar.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92,
    );
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/85" onClick={onCancel} />
      <div className="relative bg-dark_bg_2 rounded-2xl p-6 max-w-md w-full shadow-2xl ring-1 ring-white/10">
        <p className="text-center text-white font-semibold mb-4">
          {t("resume.photo.cropTitle")}
        </p>
        <motionCanvas
          canvasRef={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        />
        <input
          type="range"
          min="0.3"
          max="3"
          step="0.02"
          value={scale}
          onChange={(e) => setScale(Number(e.target.value))}
          className="w-full mt-4 accent-emerald-500"
          aria-label={t("resume.photo.cropZoom")}
        />
        <div className="mt-6 flex justify-center gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 min-h-[48px] rounded-full bg-white/10 text-gray-200"
          >
            {t("resume.photo.cropRetry")}
          </button>
          <button
            type="button"
            onClick={handleValidate}
            className="px-6 py-3 min-h-[48px] rounded-full bg-emerald-600 text-white font-semibold"
          >
            {t("resume.photo.cropValidate")}
          </button>
        </div>
      </div>
    </div>
  );
}

function motionCanvas({
  canvasRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerLeave,
}) {
  return (
    <canvas
      ref={canvasRef}
      className="mx-auto rounded-xl touch-none cursor-grab active:cursor-grabbing border border-white/20"
      style={{ width: 280, height: 280 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
    />
  );
}