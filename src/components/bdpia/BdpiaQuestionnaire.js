import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import PulseLoader from "react-spinners/PulseLoader";

import BdpiaProgressBar from "./BdpiaProgressBar";
import BdpiaCategoryIntro from "./screens/BdpiaCategoryIntro";
import BdpiaSlider from "./screens/BdpiaSlider";
import BdpiaVisualSelect from "./screens/BdpiaVisualSelect";
import BdpiaSwipe from "./screens/BdpiaSwipe";
import BdpiaDuel from "./screens/BdpiaDuel";
import BdpiaScenario from "./screens/BdpiaScenario";
import BdpiaAdjectiveGrid from "./screens/BdpiaAdjectiveGrid";
import BdpiaAptitude from "./screens/BdpiaAptitude";
import BdpiaLouisPrelim from "./screens/BdpiaLouisPrelim";
import BdpiaMascotSpeaker from "./BdpiaMascotSpeaker";
import { getBdpiaProgress } from "../../utils/bdpiaProgress";
import {
  submitBdpiaAnswer,
  goBackBdpia,
  getBdpiaSession,
} from "../../store/slices/bdpiaSlice";

export default function BdpiaQuestionnaire({ mascot, onQuizComplete, onRestart }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const session = useSelector((state) => state.bdpia.session);
  const status = useSelector((state) => state.bdpia.status);

  const [screenKey, setScreenKey] = useState(0);

  const screen = session?.screen;
  const sessionId = session?.sessionId;
  const isGenerating = session?.status === "generating_screens";
  const isFinalScreen = screen?.type === "final_result";

  const progress = useMemo(
    () => getBdpiaProgress(session),
    [session],
  );

  const showCategoryInfo = useMemo(() => {
    if (!screen?.category || !screen?.categoryLabel || !screen?.questionIndex) return false;
    if (screen.type === "aptitude_block") return false;
    const total = Number(screen.questionTotal ?? 0);
    return total > 1;
  }, [screen]);

  useEffect(() => {
    if (!isGenerating || !sessionId) return undefined;
    const id = setInterval(() => {
      dispatch(getBdpiaSession({ token: user.token, id: sessionId }));
    }, 2000);
    return () => clearInterval(id);
  }, [isGenerating, sessionId, dispatch, user.token]);

  const handleSubmit = useCallback(
    async (response) => {
      if (!screen || !sessionId) return;
      if (screen.type === "final_result") {
        onQuizComplete();
        return;
      }
      const action = await dispatch(
        submitBdpiaAnswer({
          token: user.token,
          id: sessionId,
          screenKey: screen.key,
          response,
        }),
      );
      if (submitBdpiaAnswer.fulfilled.match(action)) {
        const data = action.payload;
        setScreenKey((k) => k + 1);
        if (data.completed || data.screen?.type === "final_result") {
          onQuizComplete();
        }
      }
    },
    [screen, sessionId, dispatch, user.token, onQuizComplete],
  );

  const handleBack = useCallback(async () => {
    if (!sessionId) return;
    if ((session?.index ?? 0) === 0) {
      onRestart();
      return;
    }
    const action = await dispatch(goBackBdpia({ token: user.token, id: sessionId }));
    if (goBackBdpia.fulfilled.match(action)) {
      setScreenKey((k) => k - 1);
    }
  }, [sessionId, session?.index, dispatch, user.token, onRestart]);

  if (isGenerating || (status === "loading" && !screen)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 tall:gap-10 py-16 tall:py-24 px-6 text-center min-h-full">
        <PulseLoader color="#878af0" size={14} />
        <p className="text-xl tall:text-2xl text-dark_text_1">{t("bdpia.question.generatingTitle")}</p>
        <p className="text-base tall:text-lg text-dark_text_3 max-w-md tall:max-w-xl">
          {session?.message || t("bdpia.question.generatingHint")}
        </p>
      </div>
    );
  }

  if (!screen || isFinalScreen) {
    return (
      <div className="flex justify-center py-12">
        <PulseLoader color="#878af0" size={12} />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 gap-4 tall:gap-5 w-full min-h-full max-w-3xl tall:max-w-4xl mx-auto">
      <BdpiaProgressBar
        currentStep={progress.currentStep}
        maxStep={progress.maxStep}
        percent={progress.percent}
        questionIndex={screen.questionIndex ?? 0}
        questionTotal={screen.questionTotal ?? 0}
        showQuestionMeta={showCategoryInfo}
        progressSteps={progress.progressSteps}
      />

      <BdpiaMascotSpeaker
        mascot={mascot}
        session={session}
        screen={screen}
        triggerKey={screenKey}
      />

      <div
        key={screenKey}
        className="flex flex-1 min-h-0 flex-col justify-between overflow-y-auto overflow-x-hidden pb-2 tall:pb-4"
      >
        {screen.type === "category_intro" ? (
          <BdpiaCategoryIntro screen={screen} onContinue={() => handleSubmit(null)} />
        ) : null}
        {screen.type === "slider" ? (
          <BdpiaSlider screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "visual_select" ? (
          <BdpiaVisualSelect screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "swipe" ? (
          <BdpiaSwipe screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "duel" ? (
          <BdpiaDuel screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "scenario_choice" ? (
          <BdpiaScenario screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "adjective_grid" ? (
          <BdpiaAdjectiveGrid screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "aptitude_block" ? (
          <BdpiaAptitude screen={screen} onSubmit={handleSubmit} />
        ) : null}
        {screen.type === "louis_prelim" ? (
          <BdpiaLouisPrelim screen={screen} onSubmit={handleSubmit} />
        ) : null}
      </div>

      <button
        type="button"
        onClick={handleBack}
        className="min-h-[52px] tall:min-h-[60px] text-left text-base tall:text-lg text-dark_text_3 flex items-center gap-2 shrink-0"
      >
        <span aria-hidden>←</span>
        {t("bdpia.question.prevExercise")}
      </button>
    </div>
  );
}