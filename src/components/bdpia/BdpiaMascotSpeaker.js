import React, { useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVolumeHigh, faVolumeXmark } from "@fortawesome/free-solid-svg-icons";

import { getBdpiaMascotImage } from "../../utils/bdpiaMascotAssets";
import {
  getBdpiaSpeechSnapshot,
  subscribeBdpiaSpeech,
  toggleBdpiaSpeechMute,
  playBdpiaMascotPrompt,
  stopBdpiaMascotPlayback,
  getBdpiaMascotPrompt,
} from "../../utils/bdpiaSpeech";

export default function BdpiaMascotSpeaker({ mascot, session, screen, triggerKey }) {
  const { t } = useTranslation();
  const { muted, speaking } = useSyncExternalStore(
    subscribeBdpiaSpeech,
    getBdpiaSpeechSnapshot,
    getBdpiaSpeechSnapshot,
  );

  const { text, audioUrl } = getBdpiaMascotPrompt(session, screen, t);
  const screenIdentity = screen?.key ?? triggerKey;

  useEffect(() => {
    if (!mascot || !screen) return undefined;
    playBdpiaMascotPrompt({ text, audioUrl, mascot });
    return () => stopBdpiaMascotPlayback();
  }, [mascot, text, audioUrl, screenIdentity]);

  useEffect(() => {
    if (muted) stopBdpiaMascotPlayback();
  }, [muted]);

  const label =
    mascot === "louis"
      ? t("bdpia.landing.mascotLouis")
      : t("bdpia.landing.mascotMarcus");

  const statusKey = speaking
    ? "bdpia.mascot.speaking"
    : muted
      ? "bdpia.mascot.muted"
      : "bdpia.mascot.guide";

  return (
    <div className="flex w-full items-center gap-4 tall:gap-5 rounded-2xl border border-white/10 bg-dark_bg_3/90 px-4 tall:px-5 py-3 tall:py-4 shrink-0">
      <div
        className={`relative h-[72px] w-[72px] tall:h-20 tall:w-20 shrink-0 overflow-hidden rounded-2xl ${
          speaking ? "ring-2 ring-blue_4/50 shadow-[0_0_20px_rgba(135,138,240,0.35)]" : ""
        }`}
      >
        <img
          src={getBdpiaMascotImage(mascot)}
          alt={label}
          className="h-full w-full object-cover object-top"
        />
      </div>

      <div className="min-w-0 flex-1 text-left">
        <p className="text-xl tall:text-2xl font-bold text-blue_4 leading-tight">{label}</p>
        <div className="mt-1 flex items-center gap-2">
          {speaking ? (
            <span className="inline-flex items-end gap-0.5 h-4" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="block w-1 rounded-sm bg-blue_4 animate-pulse"
                  style={{
                    height: `${8 + (i % 2) * 6}px`,
                    animationDelay: `${i * 0.12}s`,
                  }}
                />
              ))}
            </span>
          ) : null}
          <span className="text-sm tall:text-base text-dark_text_3">{t(statusKey)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => toggleBdpiaSpeechMute()}
        className={`flex h-12 w-12 tall:h-14 tall:w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-dark_bg_2 text-dark_text_2 transition ${
          muted ? "opacity-50" : ""
        }`}
        title={t(muted ? "bdpia.mascot.unmuteTitle" : "bdpia.mascot.muteTitle")}
        aria-pressed={muted}
      >
        <FontAwesomeIcon icon={muted ? faVolumeXmark : faVolumeHigh} className="text-xl" />
      </button>
    </div>
  );
}