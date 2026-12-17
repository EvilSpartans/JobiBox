import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import {
 createResume,
 fetchResumeSettings,
 getResume,
 updateResume,
} from "../../store/slices/resumeSlice";
import ResumeHeader from "../../components/resume/ResumeHeader";
import Footer from "../../components/resume/Footer";
import CVStepper from "../../components/resume/Stepper";
import FormSeparator from "../../components/resume/FormSeparator";
import { CV_STEPS_STEPPER, TEMPLATES, COLORS } from "../../utils/IAResume";
import {
 buildAllowedMainColors,
 buildAllowedTemplates,
 isMainColorConstrained,
 normalizeHexForCompare,
 pickDefaultMainColor,
 pickDefaultTemplate,
 resolveCvthequeBusinessId,
} from "../../utils/resumeCvtheque";
import {
 ATS_TEMPLATE_KEY,
 buildDisplayTemplates,
 getVisibleCategoryIds,
} from "../../utils/cvTemplateCategories";
import { ATS_TEMPLATE_IMAGE } from "../../utils/IAResume";
import { getCurrentLang } from "../../i18n";
import Wheel from "@uiw/react-color-wheel";
import GlowBackground from "../../components/resume/GlowBackground";

const FONT_SCALE_TICKS = [
 { value: 0.625, label: "2XS" },
 { value: 0.75,  label: "XS"  },
 { value: 0.875, label: "S"   },
 { value: 1.0,   label: "M"   },
 { value: 1.125, label: "L"   },
 { value: 1.25,  label: "XL"  },
 { value: 1.375, label: "2XL" },
];

export default function Customization() {
 const { t } = useTranslation();
 const user = useSelector((state) => state.user.user);
 const token = user?.token;
 const navigate = useNavigate();
 const dispatch = useDispatch();

 const {
  status,
  resume,
  resumeSettings,
  resumeSettingsStatus,
 } = useSelector((state) => state.resume);
 const loading = status === "loading";

 const businessId = resolveCvthequeBusinessId(user, resume);
 const settingsBlocking = Boolean(businessId) && resumeSettingsStatus === "loading";

 const effectiveSettings = businessId ? resumeSettings : null;
 const excluded = effectiveSettings?.excludedMainColorPresets ?? [];
 const additional = effectiveSettings?.additionalMainColors ?? [];
 const mainColorConstrained = Boolean(
  effectiveSettings && isMainColorConstrained(excluded, additional),
 );
 const allowedMainColors = useMemo(
  () => buildAllowedMainColors(excluded, additional),
  [excluded, additional],
 );

 const designs = useMemo(() => {
  if (!businessId) return TEMPLATES;
  if (resumeSettingsStatus === "failed" || !resumeSettings) return TEMPLATES;
  return buildAllowedTemplates(resumeSettings.allowedTemplates ?? [], TEMPLATES);
 }, [businessId, resumeSettings, resumeSettingsStatus]);

 const [templateCategoryId, setTemplateCategoryId] = useState("all");

 const visibleTemplateCategoryIds = useMemo(
  () => getVisibleCategoryIds(designs),
  [designs],
 );

 const atsCard = useMemo(
  () => ({
   key: ATS_TEMPLATE_KEY,
   label: t("resume.customization.templateAts"),
   image: ATS_TEMPLATE_IMAGE,
  }),
  [t],
 );

 const filteredDesigns = useMemo(
  () => buildDisplayTemplates(designs, templateCategoryId, atsCard),
  [designs, templateCategoryId, atsCard],
 );

 const resolveTemplateForApi = useCallback(
  (selectedKey) => {
   if (selectedKey === ATS_TEMPLATE_KEY) {
    return pickDefaultTemplate(resume?.template, designs);
   }
   return selectedKey;
  },
  [designs, resume?.template],
 );

 useEffect(() => {
  if (!visibleTemplateCategoryIds.includes(templateCategoryId)) {
   setTemplateCategoryId("all");
  }
 }, [visibleTemplateCategoryIds, templateCategoryId]);

 const [title, setTitle] = useState("");
 const [selectedDesign, setSelectedDesign] = useState(TEMPLATES[0]?.key ?? null);
 const isAtsSelection = selectedDesign === ATS_TEMPLATE_KEY;
 const [selectedColor, setSelectedColor] = useState("#10B981");
 const [showColorPicker, setShowColorPicker] = useState(false);
 const [fontScale, setFontScale] = useState(1.0);

 const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(0);
 const sliderRef = useRef(null);
 const selectedTemplateIndexRef = useRef(0);
 const programmaticNavGenRef = useRef(0);
 const programmaticNavUnlockTimerRef = useRef(null);

 useEffect(() => () => clearTimeout(programmaticNavUnlockTimerRef.current), []);

 useEffect(() => {
  if (businessId == null || businessId === "" || !token) return;
  dispatch(fetchResumeSettings({ token, businessId: String(businessId) }));
 }, [dispatch, businessId, token]);

 useEffect(() => {
  const resumeId = localStorage.getItem("resumeId");
  if (!resumeId || !user?.token) return;

  dispatch(getResume({ token: user.token, id: resumeId }));
 }, [dispatch, user]);

 useEffect(() => {
  if (!filteredDesigns.length) return;
  setSelectedDesign((prev) => {
   if (resume?.ats) return ATS_TEMPLATE_KEY;
   if (prev === ATS_TEMPLATE_KEY) return prev;
   if (filteredDesigns.some((d) => d.key === prev)) return prev;
   const tpl = pickDefaultTemplate(
    resume?.template,
    designs,
   );
   return filteredDesigns.some((d) => d.key === tpl) ? tpl : filteredDesigns[1]?.key ?? filteredDesigns[0]?.key;
  });
 }, [resume?.id, resume?.ats, resume?.template, filteredDesigns, designs]);

 useEffect(() => {
  const idx = filteredDesigns.findIndex((d) => d.key === selectedDesign);
  if (idx >= 0) {
   setSelectedTemplateIndex(idx);
   selectedTemplateIndexRef.current = idx;
  }
 }, [filteredDesigns, selectedDesign]);

 useEffect(() => {
  if (!mainColorConstrained || !allowedMainColors.length) return;
  setSelectedColor((prev) => {
   const cur = normalizeHexForCompare(prev);
   if (cur && allowedMainColors.includes(cur)) return cur;
   return pickDefaultMainColor(resume?.mainColor, allowedMainColors);
  });
 }, [mainColorConstrained, allowedMainColors, resume?.id, resume?.mainColor]);

 useEffect(() => {
  if (!resume) return;
  if (resume.title) setTitle(resume.title);
  if (resume.fontScale != null) setFontScale(resume.fontScale);
  if (!resume.mainColor) return;
  if (mainColorConstrained && allowedMainColors.length) {
   const norm = normalizeHexForCompare(resume.mainColor);
   if (norm && allowedMainColors.includes(norm)) {
    setSelectedColor(norm);
   } else {
    setSelectedColor(pickDefaultMainColor(resume.mainColor, allowedMainColors));
   }
  } else if (isValidHex(resume.mainColor)) {
   setSelectedColor(resume.mainColor);
  }
 }, [resume, mainColorConstrained, allowedMainColors]);

 const sliderKey = `${resume?.id ?? "new"}-${filteredDesigns.map((d) => d.key).join("|")}-${templateCategoryId}`;

 const slidesToShow = Math.min(3, filteredDesigns.length);

 function armProgrammaticSliderNav() {
  programmaticNavGenRef.current += 1;
  const gen = programmaticNavGenRef.current;
  clearTimeout(programmaticNavUnlockTimerRef.current);
  programmaticNavUnlockTimerRef.current = setTimeout(() => {
   if (programmaticNavGenRef.current === gen) {
    programmaticNavGenRef.current = 0;
   }
  }, 600);
 }

 const navigateTemplates = useCallback(
  (delta) => {
   const len = filteredDesigns.length;
   if (!len || !sliderRef.current) return;
   const base = selectedTemplateIndexRef.current;
   const nextIdx = (base + delta + len) % len;
   selectedTemplateIndexRef.current = nextIdx;
   armProgrammaticSliderNav();
   sliderRef.current.slickGoTo(nextIdx);
   setSelectedTemplateIndex(nextIdx);
   setSelectedDesign(filteredDesigns[nextIdx].key);
  },
  [filteredDesigns],
 );

 const sliderSettings = useMemo(
  () => ({
   infinite: false,
   waitForAnimate: false,
   speed: 350,
   slidesToShow,
   slidesToScroll: 1,
   centerMode: false,
   arrows: false,
   initialSlide: 0,
   onInit: () => {
    requestAnimationFrame(() => {
     window.dispatchEvent(new Event("resize"));
    });
   },
   afterChange: (index) => {
    if (programmaticNavGenRef.current !== 0) {
     return;
    }
    const len = filteredDesigns.length;
    if (!len) return;
    const safe =
     typeof index === "number" && index >= 0 && index < len
      ? index
      : ((index % len) + len) % len;
    selectedTemplateIndexRef.current = safe;
    setSelectedTemplateIndex(safe);
    setSelectedDesign(filteredDesigns[safe]?.key ?? null);
   },
  }),
  [filteredDesigns, slidesToShow],
 );

 useEffect(() => {
  if (!filteredDesigns.length || !sliderRef.current) return;

  const resolvedKey = filteredDesigns.some((d) => d.key === selectedDesign)
   ? selectedDesign
   : resume?.ats
     ? ATS_TEMPLATE_KEY
     : pickDefaultTemplate(resume?.template, designs);

  const idx = filteredDesigns.findIndex((d) => d.key === resolvedKey);
  const target = idx >= 0 ? idx : 0;

  armProgrammaticSliderNav();
  sliderRef.current.slickGoTo(target, true);
 }, [sliderKey]);

 const isValidHex = (hex) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex);

 const colorToSave = useMemo(() => {
  if (mainColorConstrained && allowedMainColors.length) {
   return pickDefaultMainColor(selectedColor, allowedMainColors);
  }
  return isValidHex(selectedColor) ? selectedColor : resume?.mainColor || "#10B981";
 }, [mainColorConstrained, allowedMainColors, selectedColor, resume?.mainColor]);

 const canProceed =
  Boolean(title?.trim()) && Boolean(selectedDesign) && !settingsBlocking;

 const buildUpdatePayload = useCallback(
  () => ({
   personalInfo: resume?.personalInfo,
   contractType: resume?.contractType || [],
   languages: resume?.languages || [],
   skills: resume?.skills || [],
   softSkills: resume?.softSkills || [],
   trainings: resume?.trainings || [],
   experiences: resume?.experiences || [],
   presentation: resume?.presentation || "",
   alternanceDuration: resume?.alternanceDuration || "",
   alternanceStartDate: resume?.alternanceStartDate || "",
   title,
   template: resolveTemplateForApi(selectedDesign),
   mainColor: colorToSave,
   fontScale,
   ats: isAtsSelection,
  }),
  [resume, title, selectedDesign, colorToSave, fontScale, resolveTemplateForApi, isAtsSelection],
 );

 const handleNavigate = async (step, direction) => {
  if (direction === "backward") {
   navigate(step.path);
   return;
  }

  if (!canProceed || loading) return;

  try {
   const resumeId = localStorage.getItem("resumeId");

   if (resumeId) {
    await dispatch(
     updateResume({
      token,
      id: resumeId,
      payload: buildUpdatePayload(),
     }),
    ).unwrap();

    navigate(step.path);
    return;
   }

   const action = await dispatch(
    createResume({
     token,
     title,
     template: resolveTemplateForApi(selectedDesign),
     mainColor: colorToSave,
     fontScale,
     ats: isAtsSelection,
     locale: getCurrentLang(),
    }),
   );

   if (createResume.fulfilled.match(action)) {
    const created = action.payload;
    localStorage.setItem("resumeId", created.id);

    navigate(step.path);
   } else {
    console.error("Création du CV échouée :", action);
   }
  } catch (error) {
   console.error("Erreur handleNavigate :", error);
  }
 };

 const handleNext = () => {
  const nextStep = CV_STEPS_STEPPER.find((s) => s.id === currentStep + 1);
  if (nextStep) handleNavigate(nextStep, "forward");
 };

 const currentStep = 1;
 const completedSteps = [];

 const constrainedSwatchSelected = (hexUpper) =>
  normalizeHexForCompare(selectedColor) === hexUpper;

 const displayColor =
  isValidHex(selectedColor) ? selectedColor : resume?.mainColor || "#10B981";

 return (
  <div className="relative h-screen dark:bg-dark_bg_1 overflow-hidden">
   <ResumeHeader goBackProps={{ itemsToRemove: ["resumeId"] }} />

   <GlowBackground />

   <div className="relative z-10 h-full flex items-center justify-center px-4">
    <div
     className="flex flex-col w-full max-w-5xl
                   h-[88vh]
                   overflow-y-auto scrollbar-none
                   p-6 sm:p-8 md:p-10
                   rounded-3xl
                   bg-gradient-to-br from-dark_bg_2/80 to-dark_bg_1/80
                   backdrop-blur-xl shadow-2xl ring-1 ring-white/10"
    >
     <CVStepper
      currentStep={currentStep}
      completedSteps={completedSteps}
      disabled={!canProceed}
      loading={loading}
      onNavigate={handleNavigate}
     />

     {settingsBlocking && (
      <p className="mt-4 text-center text-sm text-gray-400">
       {t("resume.customization.loadingCvtheque")}
      </p>
     )}

     <div className="mt-10 max-w-xl mx-auto w-full">
      <label className="block text-sm text-gray-300 mb-3">{t("resume.customization.titleLabel")}</label>
      <input
       type="text"
       value={title}
       onChange={(e) => setTitle(e.target.value)}
       placeholder={t("resume.customization.titlePlaceholder")}
       className="w-full rounded-xl bg-white/5 border border-white/10
                       text-white px-4 py-3 focus:border-emerald-500 outline-none"
      />
     </div>

     <div className="mt-10 flex flex-col">
      <h3 className="text-lg font-semibold text-emerald-300 text-center mb-4">
       {t("resume.customization.chooseDesign")}
      </h3>

      <div className="flex flex-wrap justify-center gap-2 px-2 mb-4">
       {visibleTemplateCategoryIds.map((categoryId) => (
        <button
         key={categoryId}
         type="button"
         onClick={() => setTemplateCategoryId(categoryId)}
         aria-pressed={templateCategoryId === categoryId}
         className={`px-3 py-1.5 rounded-full border text-xs sm:text-sm transition-all ${
          templateCategoryId === categoryId
           ? "bg-emerald-600/20 border-emerald-500 text-emerald-200 font-medium"
           : "border-white/15 text-gray-300 hover:border-emerald-400 hover:text-emerald-300"
         }`}
        >
         {t(`resume.customization.templateFilter_${categoryId}`)}
        </button>
       ))}
      </div>

      <div className="template-slider-wrap flex-shrink-0 px-14 sm:px-16 py-2 overflow-x-clip">
       <button
        type="button"
        className="slick-arrow slick-prev template-slick-arrow"
        aria-label="Template précédent"
        onClick={() => navigateTemplates(-1)}
       />
       <button
        type="button"
        className="slick-arrow slick-next template-slick-arrow"
        aria-label="Template suivant"
        onClick={() => navigateTemplates(1)}
       />
       <Slider ref={sliderRef} key={sliderKey} {...sliderSettings}>
        {filteredDesigns.map((design, index) => (
         <div
          key={design.key}
          className="flex justify-center cursor-pointer"
          onClick={() => {
           selectedTemplateIndexRef.current = index;
           armProgrammaticSliderNav();
           setSelectedTemplateIndex(index);
           setSelectedDesign(design.key);
           sliderRef.current?.slickGoTo(index);
          }}
         >
          <div
           className={`rounded-xl overflow-hidden shadow-xl bg-white/5 flex items-center justify-center transition-all relative ${
            selectedTemplateIndex === index
             ? "ring-2 ring-emerald-500 ring-offset-2 ring-offset-dark_bg_2"
             : "ring-1 ring-white/10"
           }`}
           style={{
            width: "min(190px, 55vw)",
            aspectRatio: "210/297",
            minHeight: 160,
           }}
          >
           <img
            src={design.image}
            alt={design.label}
            className="max-w-full max-h-full object-contain"
           />
           {design.key === ATS_TEMPLATE_KEY && (
            <span
             className="absolute top-2 left-2 px-2 py-0.5 rounded text-xs font-bold bg-emerald-600 text-white shadow"
             aria-hidden="true"
            >
             ATS
            </span>
           )}
           {selectedTemplateIndex === index && (
            <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none" />
           )}
          </div>
         </div>
        ))}
       </Slider>
      </div>
     </div>

     <FormSeparator compact />

     <div className="mt-8">
      <h3 className="text-lg font-semibold text-emerald-300 text-center mb-2">
       {t("resume.customization.textSizeLabel")}
      </h3>
      <p className="text-center text-sm text-gray-400 mb-4">
       {t("resume.customization.textSizeHint")}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
       {FONT_SCALE_TICKS.map((tick) => (
        <button
         key={tick.value}
         type="button"
         onClick={() => setFontScale(tick.value)}
         className={`px-4 py-2 rounded-full border text-sm font-semibold transition-all
          ${fontScale === tick.value
           ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-110"
           : "border-white/10 text-gray-300 hover:border-emerald-400 hover:text-emerald-300"
          }`}
        >
         {tick.label}
        </button>
       ))}
      </div>
     </div>

     <FormSeparator compact />

     <div className="mt-8">
      <h3 className="text-lg font-semibold text-emerald-300 text-center mb-2">
       {t("resume.customization.mainColor")}
      </h3>

      <div className="flex justify-center">
       <button
        type="button"
        onClick={() => setShowColorPicker(true)}
        className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
       >
        <div
         className="w-12 h-12 rounded-xl ring-2 ring-white/20"
         style={{ backgroundColor: displayColor }}
        />
        <span className="text-white font-medium">{t("resume.customization.chooseColor")}</span>
       </button>
      </div>

      {showColorPicker && (
       <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/70" onClick={() => setShowColorPicker(false)} />
        <div
         className="relative bg-dark_bg_2 rounded-2xl p-6 max-w-md w-full shadow-2xl ring-1 ring-white/10"
         onClick={(e) => e.stopPropagation()}
        >
         <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold text-emerald-300">
           {t("resume.customization.chooseColor")}
          </h4>
          <button
           type="button"
           onClick={() => setShowColorPicker(false)}
           className="text-gray-400 hover:text-white text-2xl leading-none"
          >
           ×
          </button>
         </div>

         {!mainColorConstrained && (
          <>
           <div className="flex justify-center mb-6">
            <Wheel
             color={/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(selectedColor) ? selectedColor : "#10B981"}
             onChange={(color) => setSelectedColor(color.hex)}
             width={220}
             height={220}
            />
           </div>
           <p className="text-sm text-gray-400 mb-2">{t("resume.customization.customCode")}</p>
           <div className="flex items-center gap-3 mb-4">
            <input
             type="text"
             value={selectedColor}
             onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith("#") && val.length <= 7) {
               setSelectedColor(val);
              } else if (!val.startsWith("#") && val.length <= 6) {
               setSelectedColor(val ? `#${val}` : "#");
              }
             }}
             onBlur={(e) => {
              const val = e.target.value.trim();
              const hex = val.startsWith("#") ? val : `#${val}`;
              if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex)) {
               const hex6 =
                hex.length === 4
                 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
                 : hex;
               setSelectedColor(hex6);
              }
             }}
             placeholder="#ffffff"
             className="flex-1 px-3 py-2 rounded-lg bg-dark_bg_3 border border-white/10 text-white font-mono text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <div
             className="w-10 h-10 rounded-lg ring-2 ring-white/20 flex-shrink-0"
             style={{
              backgroundColor: /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(selectedColor)
               ? selectedColor
               : "#333",
             }}
            />
           </div>
          </>
         )}

         <p className="text-sm text-gray-400 mb-3">{t("resume.customization.presetColors")}</p>
         <div
          className={`grid gap-2 ${mainColorConstrained ? "grid-cols-8" : "grid-cols-10"}`}
         >
          {mainColorConstrained
           ? allowedMainColors.map((hexUpper) => (
              <button
               key={hexUpper}
               type="button"
               onClick={() => setSelectedColor(hexUpper)}
               className={`w-8 h-8 rounded-lg transition ring-offset-2 ring-offset-dark_bg_2
                ${
                 constrainedSwatchSelected(hexUpper)
                  ? "ring-2 ring-white scale-110"
                  : "ring-1 ring-white/10 hover:scale-105"
                }`}
               style={{ backgroundColor: hexUpper }}
               title={hexUpper}
              />
             ))
           : COLORS.map((color) => (
              <button
               key={color.value}
               type="button"
               onClick={() => setSelectedColor(color.value)}
               className={`w-8 h-8 rounded-lg transition ring-offset-2 ring-offset-dark_bg_2
                ${
                 normalizeHexForCompare(selectedColor) === normalizeHexForCompare(color.value)
                  ? "ring-2 ring-white scale-110"
                  : "ring-1 ring-white/10 hover:scale-105"
                }`}
               style={{ backgroundColor: color.value }}
               title={color.name}
              />
             ))}
         </div>

         <div className="mt-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg ring-2 ring-white/20" style={{ backgroundColor: displayColor }} />
          <span className="text-sm text-gray-400 font-mono">{displayColor}</span>
         </div>

         <button
          type="button"
          onClick={() => setShowColorPicker(false)}
          className="mt-4 w-full py-2 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition"
         >
          {t("resume.customization.confirmColor")}
         </button>
        </div>
       </div>
      )}
     </div>

     <div className="pt-10 flex justify-end">
      <Footer onClick={handleNext} disabled={!canProceed} loading={loading} />
     </div>
    </div>
   </div>
  </div>
 );
}
