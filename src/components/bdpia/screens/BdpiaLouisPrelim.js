import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaLouisPrelim({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [job, setJob] = useState("");

  return (
    <div className="flex flex-col gap-4 tall:gap-6 w-full max-w-xl tall:max-w-2xl mx-auto flex-1 justify-between py-1 tall:py-2">
      <h3 className="text-2xl tall:text-3xl font-semibold text-center text-dark_text_1 px-2">{screen.title}</h3>
      <p className="text-lg tall:text-xl text-dark_text_2 text-center">{t("bdpia.question.louisJobHint")}</p>
      <label className="sr-only" htmlFor="bdpia-target-job">
        {t("bdpia.question.louisJobLabel")}
      </label>
      <input
        id="bdpia-target-job"
        type="text"
        value={job}
        onChange={(e) => setJob(e.target.value)}
        placeholder={t("bdpia.question.louisJobPlaceholder")}
        className="min-h-[64px] tall:min-h-[80px] w-full rounded-2xl border border-white/15 bg-dark_bg_3 px-5 tall:px-6 text-lg tall:text-xl text-dark_text_1"
        autoComplete="off"
      />
      <button
        type="button"
        disabled={!job.trim()}
        onClick={() =>
          onSubmit({
            target: "yes",
            target_job_text: job.trim(),
          })
        }
        className="w-full min-h-[72px] tall:min-h-[88px] rounded-2xl bg-blue_4 text-xl tall:text-2xl font-semibold text-white disabled:opacity-40 shadow-lg shadow-blue_4/20"
      >
        {t("bdpia.question.continue")}
      </button>
    </div>
  );
}