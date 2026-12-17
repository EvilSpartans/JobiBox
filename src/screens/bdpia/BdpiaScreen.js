import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import PulseLoader from "react-spinners/PulseLoader";

import Logout from "../../components/core/Logout";
import GoBack from "../../components/core/GoBack";
import { AuthPageShell } from "../../components/core/AuthLayout";
import BdpiaLanding from "../../components/bdpia/BdpiaLanding";
import BdpiaModeSelect from "../../components/bdpia/BdpiaModeSelect";
import BdpiaQuestionnaire from "../../components/bdpia/BdpiaQuestionnaire";
import BdpiaFinal from "../../components/bdpia/BdpiaFinal";
import {
  startBdpiaSession,
  completeBdpia,
  resetBdpia,
} from "../../store/slices/bdpiaSlice";
import { stopBdpiaMascotPlayback } from "../../utils/bdpiaSpeech";

export default function BdpiaScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const { session, status, errorCode, completeOk, completeError } = useSelector(
    (state) => state.bdpia,
  );

  const [phase, setPhase] = useState("landing");
  const [mascot, setMascot] = useState(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    return () => {
      stopBdpiaMascotPlayback();
      dispatch(resetBdpia());
    };
  }, [dispatch]);

  useEffect(() => {
    if (errorCode === "ACCESS_DENIED" && phase !== "access_error") {
      setPhase("access_error");
    }
  }, [errorCode, phase]);

  const runComplete = useCallback(() => {
    const id = session?.sessionId;
    if (!id || completing) return;
    setCompleting(true);
    setPhase("final");
    dispatch(completeBdpia({ token: user.token, id }));
  }, [session?.sessionId, completing, dispatch, user.token]);

  const onQuizComplete = useCallback(() => {
    runComplete();
  }, [runComplete]);

  const onMascotSelected = (m) => {
    setMascot(m);
    setPhase("mode_select");
  };

  const onModeSelected = async (mode) => {
    const action = await dispatch(
      startBdpiaSession({ token: user.token, mascot, mode }),
    );
    if (startBdpiaSession.fulfilled.match(action)) {
      setPhase("quiz");
    }
  };

  const onRestart = () => {
    stopBdpiaMascotPlayback();
    dispatch(resetBdpia());
    setMascot(null);
    setPhase("landing");
    setCompleting(false);
  };

  const shell = (children) => (
    <div className="h-screen dark:bg-dark_bg_1 flex items-center justify-center overflow-hidden">
      <GoBack />
      <Logout />
      <div className="flex w-full mx-auto h-full min-h-0">
        <AuthPageShell outerClassName="p-2 sm:p-3">
          <div className="flex min-h-0 flex-1 flex-col h-full min-h-full px-4 sm:px-6 tall:px-14 py-8 tall:py-12 overflow-y-auto overflow-x-hidden max-h-screen">
            {children}
          </div>
        </AuthPageShell>
      </div>
    </div>
  );

  if (phase === "access_error") {
    return shell(
      <div className="flex flex-1 flex-col justify-center items-center gap-10 tall:gap-12 text-center max-w-lg tall:max-w-2xl mx-auto min-h-full py-6 tall:py-10">
        <p className="text-xl tall:text-2xl text-dark_text_1 leading-relaxed">
          {t("bdpia.error.accessDenied")}
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="min-h-[56px] tall:min-h-[72px] rounded-2xl bg-blue_4 px-10 tall:px-14 text-lg tall:text-xl font-semibold text-white"
        >
          {t("bdpia.error.backHome")}
        </button>
      </div>,
    );
  }

  if (phase === "landing") {
    return shell(<BdpiaLanding onSelect={onMascotSelected} />);
  }

  if (phase === "mode_select") {
    return shell(
      <BdpiaModeSelect
        mascot={mascot}
        loading={status === "loading"}
        onBack={() => {
          setMascot(null);
          setPhase("landing");
        }}
        onSelect={onModeSelected}
      />,
    );
  }

  if (phase === "quiz") {
    return shell(
      <BdpiaQuestionnaire
        mascot={mascot}
        onQuizComplete={onQuizComplete}
        onRestart={onRestart}
      />,
    );
  }

  if (phase === "final") {
    const loading = status === "loading" && !completeOk && !completeError;
    return shell(
      loading ? (
        <div className="flex justify-center py-20">
          <PulseLoader color="#878af0" size={14} />
        </div>
      ) : (
        <BdpiaFinal
          success={completeOk}
          onRetry={() => {
            setCompleting(false);
            runComplete();
          }}
        />
      ),
    );
  }

  return shell(
    <div className="flex justify-center py-20">
      <PulseLoader color="#878af0" size={14} />
    </div>,
  );
}