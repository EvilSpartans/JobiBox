import axios from "axios";
import { A4_HEIGHT, PREVIEW_A4_WIDTH } from "./cvPreviewPagination";

export { PREVIEW_A4_WIDTH };
export const PREVIEW_A4_HEIGHT = A4_HEIGHT;

const OVERFLOW_EXTRA_PX = 32;
const OVERFLOW_MAX_RATIO = 1.15;
const PAGE_HEIGHT_EPS_PX = 24;
const UNDERFILL_CONTENT_RATIO = 0.72;

const FIT_MESSAGE_TYPE = "resume-preview-fit";

export function classifyPreviewMeasurements(scrollHeight, contentBottom) {
  const overflowMin = PREVIEW_A4_HEIGHT + OVERFLOW_EXTRA_PX;
  const overflowMax = PREVIEW_A4_HEIGHT * OVERFLOW_MAX_RATIO;

  if (scrollHeight > overflowMin && scrollHeight <= overflowMax) {
    return "overflow";
  }

  if (
    scrollHeight <= PREVIEW_A4_HEIGHT + PAGE_HEIGHT_EPS_PX &&
    contentBottom > 0 &&
    contentBottom < PREVIEW_A4_HEIGHT * UNDERFILL_CONTENT_RATIO
  ) {
    return "underfill";
  }

  return "ok";
}

function buildMeasureInlineScript() {
  const w = PREVIEW_A4_WIDTH;
  const h = PREVIEW_A4_HEIGHT;
  return `
(function(){
  function isQr(el){
    var cls=(el.getAttribute('class')||'').toLowerCase();
    if(cls.indexOf('qr')>=0) return true;
    if(el.tagName==='CANVAS') return true;
    var p=el.parentElement;
    while(p){
      var c=(p.getAttribute('class')||'').toLowerCase();
      if(c.indexOf('qr')>=0) return true;
      p=p.parentElement;
    }
    return false;
  }
  function contentBottom(){
    var cv=document.querySelector('.cv');
    if(!cv) return 0;
    var cvTop=cv.getBoundingClientRect().top;
    var sel='section, article, .ent, header, footer, main, .block, .experience, .education, .skills, .summary, p, ul, ol';
    var nodes=cv.querySelectorAll(sel);
    var max=0;
    for(var i=0;i<nodes.length;i++){
      var el=nodes[i];
      if(isQr(el)) continue;
      var r=el.getBoundingClientRect();
      var bottom=r.height>0?r.bottom-cvTop:0;
      if(bottom<=0&&el.offsetHeight) bottom=el.offsetTop+el.offsetHeight;
      if(bottom<=0) continue;
      max=Math.max(max,bottom);
    }
    if(max<=0) max=cv.offsetHeight||cv.getBoundingClientRect().height;
    return max;
  }
  function run(){
    var sh=Math.max(document.body.scrollHeight,document.documentElement.scrollHeight,${h});
    window.parent.postMessage({type:'${FIT_MESSAGE_TYPE}',scrollHeight:sh,contentBottom:contentBottom()},'*');
  }
  if(document.readyState==='complete') setTimeout(run,400);
  else window.addEventListener('load',function(){ setTimeout(run,400); });
})();
`;
}

function wrapPreviewMeasureHtml(bodyHtml) {
  const bodyCss = `body{margin:0;width:${PREVIEW_A4_WIDTH}px;min-width:${PREVIEW_A4_WIDTH}px;box-sizing:border-box;position:relative}*{box-sizing:inherit}.cv-container,.cv-wrapper{overflow:visible!important;min-height:auto!important;height:auto!important}`;
  const script = buildMeasureInlineScript();
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${bodyCss}</style></head><body>${bodyHtml}<script>${script}<\/script></body></html>`;
}

export function analyzePreviewFit(html, timeoutMs = 4000) {
  if (!html?.trim()) {
    return Promise.resolve("ok");
  }

  return new Promise((resolve) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    iframe.style.cssText = `position:fixed;left:-9999px;top:0;width:${PREVIEW_A4_WIDTH}px;height:${PREVIEW_A4_HEIGHT}px;border:0;visibility:hidden;pointer-events:none`;

    let settled = false;
    const finish = (fit) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      iframe.remove();
      resolve(fit);
    };

    const onMessage = (event) => {
      if (event.data?.type !== FIT_MESSAGE_TYPE) return;
      if (event.source !== iframe.contentWindow) return;
      const scrollHeight = Number(event.data.scrollHeight);
      const contentBottom = Number(event.data.contentBottom);
      if (!Number.isFinite(scrollHeight) || !Number.isFinite(contentBottom)) {
        finish("ok");
        return;
      }
      finish(classifyPreviewMeasurements(scrollHeight, contentBottom));
    };

    const timer = setTimeout(() => finish("ok"), timeoutMs);
    window.addEventListener("message", onMessage);
    iframe.srcdoc = wrapPreviewMeasureHtml(html);
    document.body.appendChild(iframe);
  });
}

export async function fetchResumePreviewHtml(token, resumeId) {
  const base = process.env.REACT_APP_BASE_URL;
  const { data } = await axios.get(`${base}/resume/${resumeId}/preview`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (typeof data === "string") return data;
  if (data && typeof data.html === "string") return data.html;
  return "";
}