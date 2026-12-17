import React from "react";
import { useTranslation } from "react-i18next";

export default function FontScaleAdaptModal({
  isOpen,
  kind,
  suggestedLabel,
  onApply,
  onKeep,
}) {
  const { t } = useTranslation();

  if (!isOpen || !kind || kind === "ok") return null;

  const titleKey =
    kind === "overflow"
      ? "resume.adapt.overflowTitle"
      : "resume.adapt.underfillTitle";
  const subtitleKey =
    kind === "overflow"
      ? "resume.adapt.overflowSubtitle"
      : "resume.adapt.underfillSubtitle";

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[60]">
      <div className="absolute inset-0 bg-black bg-opacity-75" />
      <div className="bg-white w-full max-w-md p-6 rounded-lg text-center z-50 relative mx-4">
        <p className="text-gray-800 text-lg font-semibold">{t(titleKey)}</p>
        <p className="text-gray-600 mt-2 text-sm">{t(subtitleKey)}</p>
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            className="bg-emerald-600 text-white px-6 py-3 min-h-[48px] rounded-md font-medium"
            onClick={onApply}
          >
            {t("resume.adapt.applySize", { label: suggestedLabel })}
          </button>
          <button
            type="button"
            className="bg-gray-300 text-gray-800 px-6 py-3 min-h-[48px] rounded-md"
            onClick={onKeep}
          >
            {t("resume.adapt.keep")}
          </button>
        </div>
      </div>
    </div>
  );
}