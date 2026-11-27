// src/ui/toast.ts
function showToast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast-item toast-${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);
  window.setTimeout(() => {
    toast.classList.add("toast-fade-out");
    window.setTimeout(() => {
      toast.remove();
    }, 400);
  }, 2600);
}

// src/ui/mobile_orientation.ts
var GUARD_ELEMENT_ID = "portrait-orientation-guard";
function detectDeviceOrientationState(probe) {
  const width = Math.max(0, Math.round(probe.width || 0));
  const height = Math.max(0, Math.round(probe.height || 0));
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);
  const isTouchInput = probe.hasCoarsePointer || probe.hasAnyCoarsePointer || (probe.maxTouchPoints || 0) > 0;
  const ua = probe.userAgent || "";
  const isPhoneUserAgent = /iPhone|iPod|Windows Phone|Android.*Mobile|Mobile Safari/i.test(ua);
  const isSmartphoneSize = shortSide > 0 && shortSide <= 540 && longSide <= 1024;
  const isSmartphone = isTouchInput && isSmartphoneSize || isPhoneUserAgent && shortSide > 0 && shortSide <= 600;
  const isPortrait = height > width;
  const isLandscape = width >= height;
  return {
    isSmartphone,
    isPortrait,
    isLandscape,
    shouldShowPortraitGuard: isSmartphone && isPortrait,
    viewportWidth: width,
    viewportHeight: height,
    shortSide,
    longSide
  };
}
function readCurrentViewportProbe() {
  if (typeof window === "undefined") {
    return {
      width: 1280,
      height: 720,
      hasCoarsePointer: false,
      hasAnyCoarsePointer: false,
      maxTouchPoints: 0,
      userAgent: ""
    };
  }
  const mm = typeof window.matchMedia === "function" ? window.matchMedia.bind(window) : null;
  return {
    width: window.innerWidth || document.documentElement?.clientWidth || 0,
    height: window.innerHeight || document.documentElement?.clientHeight || 0,
    hasCoarsePointer: mm ? mm("(pointer: coarse)").matches : false,
    hasAnyCoarsePointer: mm ? mm("(any-pointer: coarse)").matches : false,
    maxTouchPoints: typeof navigator !== "undefined" ? navigator.maxTouchPoints || 0 : 0,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent || "" : ""
  };
}
function renderPortraitGuardOverlayHtml(isVisible = true) {
  return `
    <div
      id="${GUARD_ELEMENT_ID}"
      class="portrait-orientation-guard ${isVisible ? "is-visible" : ""}"
      role="dialog"
      aria-modal="true"
      aria-label="\u0E01\u0E23\u0E38\u0E13\u0E32\u0E2B\u0E21\u0E38\u0E19\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19"
      aria-hidden="${isVisible ? "false" : "true"}"
    >
      <div class="portrait-guard-card">
        <div class="guard-phone-stage" aria-hidden="true">
          <div class="guard-phone-rotate-icon">
            <span class="guard-phone-screen">\u{1F43E}</span>
          </div>
          <span class="guard-rotate-arrow">\u21BB</span>
        </div>

        <h2 class="guard-title">\u0E01\u0E23\u0E38\u0E13\u0E32\u0E2B\u0E21\u0E38\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E08\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19</h2>
        <p class="guard-desc">
          \u0E40\u0E01\u0E21 <strong>Wild Heroes: Balance of Beasts</strong> \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19
          \u0E23\u0E2D\u0E07\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E25\u0E48\u0E19\u0E43\u0E19 <strong>\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19 (Landscape)</strong> \u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19
          \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E2B\u0E49\u0E40\u0E2B\u0E47\u0E19\u0E2A\u0E19\u0E32\u0E21\u0E23\u0E1A \u0E01\u0E32\u0E23\u0E4C\u0E14\u0E2A\u0E01\u0E34\u0E25 \u0E41\u0E25\u0E30\u0E44\u0E2D\u0E40\u0E17\u0E21\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E04\u0E23\u0E1A\u0E16\u0E49\u0E27\u0E19
        </p>

        <button type="button" class="btn btn-primary guard-landscape-btn" id="btn-lock-landscape-fullscreen">
          \u{1F4F1} \u0E40\u0E1B\u0E34\u0E14\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19
        </button>
        <p class="guard-tip">
          \u{1F4A1} \u0E2B\u0E32\u0E01\u0E2B\u0E19\u0E49\u0E32\u0E08\u0E2D\u0E44\u0E21\u0E48\u0E2B\u0E21\u0E38\u0E19\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E1B\u0E34\u0E14 "\u0E25\u0E47\u0E2D\u0E01\u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07" \u0E1A\u0E19\u0E21\u0E37\u0E2D\u0E16\u0E37\u0E2D\u0E41\u0E25\u0E49\u0E27\u0E40\u0E2D\u0E35\u0E22\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07 90\xB0
        </p>
      </div>
    </div>
  `;
}
async function requestLandscapeFullscreen() {
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  let locked = false;
  try {
    const docEl = document.documentElement;
    if (!document.fullscreenElement && typeof docEl?.requestFullscreen === "function") {
      await docEl.requestFullscreen({ navigationUI: "hide" }).catch(() => docEl.requestFullscreen());
    }
  } catch {
  }
  try {
    const orientation = window.screen?.orientation;
    if (typeof orientation?.lock === "function") {
      await orientation.lock("landscape");
      locked = true;
    }
  } catch {
    locked = false;
  }
  return locked;
}
function syncMobileOrientationUi(probe) {
  const state = detectDeviceOrientationState(probe || readCurrentViewportProbe());
  if (typeof document !== "undefined" && document.body) {
    document.documentElement?.classList?.toggle("is-mobile-landscape-root", state.isSmartphone && state.isLandscape);
    document.body.classList.toggle("is-smartphone", state.isSmartphone);
    document.body.classList.toggle("is-mobile-landscape", state.isSmartphone && state.isLandscape);
    document.body.classList.toggle("is-mobile-portrait-locked", state.shouldShowPortraitGuard);
    let guardEl = document.getElementById(GUARD_ELEMENT_ID);
    if (!guardEl) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = renderPortraitGuardOverlayHtml(state.shouldShowPortraitGuard).trim();
      guardEl = wrapper.firstElementChild;
      if (guardEl) {
        document.body.appendChild(guardEl);
        bindPortraitGuardEvents(guardEl);
      }
    }
    if (guardEl) {
      guardEl.classList.toggle("is-visible", state.shouldShowPortraitGuard);
      guardEl.setAttribute("aria-hidden", state.shouldShowPortraitGuard ? "false" : "true");
    }
  }
  return state;
}
function bindPortraitGuardEvents(guardEl) {
  const btn = guardEl.querySelector("#btn-lock-landscape-fullscreen");
  btn?.addEventListener("click", async () => {
    const locked = await requestLandscapeFullscreen();
    const updated = syncMobileOrientationUi();
    if (!locked && updated.shouldShowPortraitGuard) {
      showToast("\u{1F4F1} \u0E01\u0E23\u0E38\u0E13\u0E32\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E32\u0E23\u0E2B\u0E21\u0E38\u0E19\u0E08\u0E2D\u0E1A\u0E19\u0E21\u0E37\u0E2D\u0E16\u0E37\u0E2D \u0E41\u0E25\u0E49\u0E27\u0E15\u0E30\u0E41\u0E04\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19", "info");
    }
  });
}

// src/sim/test_mobile_orientation_phase1.ts
function assert(cond, msg) {
  if (!cond) {
    console.error(`  \u274C FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  \u2713 ${msg}`);
}
console.log("======================================================================");
console.log("  \u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19 Phase 1: Smartphone Detector & Portrait Guard ");
console.log("======================================================================\n");
console.log("\u3010 1. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19\u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07 (Portrait -> Lock) \u3011");
var iphonePortrait = detectDeviceOrientationState({
  width: 390,
  height: 844,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
});
assert(iphonePortrait.isSmartphone === true, "iPhone 390x844 \u0E16\u0E39\u0E01\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19");
assert(iphonePortrait.isPortrait === true && iphonePortrait.isLandscape === false, "\u0E23\u0E30\u0E1A\u0E38\u0E17\u0E34\u0E28\u0E17\u0E32\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07 (Portrait)");
assert(iphonePortrait.shouldShowPortraitGuard === true, "\u0E40\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07\u0E41\u0E08\u0E49\u0E07\u0E2B\u0E21\u0E38\u0E19\u0E08\u0E2D (shouldShowPortraitGuard = true)");
var androidPortrait = detectDeviceOrientationState({
  width: 412,
  height: 915,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile"
});
assert(androidPortrait.isSmartphone === true && androidPortrait.shouldShowPortraitGuard === true, "Android 412x915 \u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07 \u0E16\u0E39\u0E01\u0E41\u0E08\u0E49\u0E07\u0E43\u0E2B\u0E49\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19");
console.log("\n\u3010 2. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19 (Landscape -> Playable) \u3011");
var androidLandscape = detectDeviceOrientationState({
  width: 915,
  height: 412,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile"
});
assert(androidLandscape.isSmartphone === true, "Android 915x412 (\u0E01\u0E27\u0E49\u0E32\u0E07 > 767px) \u0E22\u0E31\u0E07\u0E04\u0E07\u0E16\u0E39\u0E01\u0E23\u0E30\u0E1A\u0E38\u0E27\u0E48\u0E32\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19");
assert(androidLandscape.isLandscape === true && androidLandscape.isPortrait === false, "\u0E23\u0E30\u0E1A\u0E38\u0E17\u0E34\u0E28\u0E17\u0E32\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19 (Landscape)");
assert(androidLandscape.shouldShowPortraitGuard === false, "\u0E44\u0E21\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19\u0E41\u0E25\u0E49\u0E27");
var iphoneLandscape = detectDeviceOrientationState({
  width: 667,
  height: 375,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5
});
assert(iphoneLandscape.isSmartphone === true && iphoneLandscape.shouldShowPortraitGuard === false, "\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19 667x375 \u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19 \u0E40\u0E02\u0E49\u0E32\u0E40\u0E25\u0E48\u0E19\u0E40\u0E01\u0E21\u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34");
console.log("\n\u3010 3. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E41\u0E22\u0E01 Tablet & Desktop \u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01 Smartphone \u3011");
var ipadPortrait = detectDeviceOrientationState({
  width: 768,
  height: 1024,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)"
});
assert(ipadPortrait.isSmartphone === false && ipadPortrait.shouldShowPortraitGuard === false, "iPad 768x1024 \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E1A\u0E31\u0E07\u0E04\u0E31\u0E1A\u0E1A\u0E25\u0E47\u0E2D\u0E01\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19");
var narrowPcWindow = detectDeviceOrientationState({
  width: 400,
  height: 700,
  hasCoarsePointer: false,
  hasAnyCoarsePointer: false,
  maxTouchPoints: 0,
  userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
});
assert(narrowPcWindow.isSmartphone === false && narrowPcWindow.shouldShowPortraitGuard === false, "\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07 PC \u0E17\u0E35\u0E48\u0E22\u0E48\u0E2D\u0E41\u0E04\u0E1A (non-coarse pointer) \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E1A\u0E25\u0E47\u0E2D\u0E01");
var desktopWide = detectDeviceOrientationState({
  width: 1280,
  height: 720,
  hasCoarsePointer: false,
  hasAnyCoarsePointer: false,
  maxTouchPoints: 0
});
assert(desktopWide.isSmartphone === false && desktopWide.shouldShowPortraitGuard === false, "Desktop 1280x720 \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E1A\u0E25\u0E47\u0E2D\u0E01");
console.log("\n\u3010 4. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07 Portrait Guard Overlay & DOM Class Toggle \u3011");
var guardHtml = renderPortraitGuardOverlayHtml(true);
assert(guardHtml.includes('id="portrait-orientation-guard"'), "\u0E21\u0E35 id portrait-orientation-guard");
assert(guardHtml.includes("is-visible"), "\u0E41\u0E2A\u0E14\u0E07\u0E04\u0E25\u0E32\u0E2A is-visible \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07");
assert(guardHtml.includes("guard-phone-rotate-icon"), "\u0E21\u0E35\u0E44\u0E2D\u0E04\u0E2D\u0E19\u0E41\u0E2D\u0E19\u0E34\u0E40\u0E21\u0E0A\u0E31\u0E19\u0E2B\u0E21\u0E38\u0E19\u0E21\u0E37\u0E2D\u0E16\u0E37\u0E2D 90 \u0E2D\u0E07\u0E28\u0E32");
assert(guardHtml.includes('id="btn-lock-landscape-fullscreen"'), "\u0E21\u0E35\u0E1B\u0E38\u0E48\u0E21\u0E40\u0E1B\u0E34\u0E14\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19");
var classSet = /* @__PURE__ */ new Set();
var createdGuard = null;
var mockClassList = {
  toggle(cls, force) {
    if (force === void 0) {
      if (classSet.has(cls)) classSet.delete(cls);
      else classSet.add(cls);
    } else if (force) {
      classSet.add(cls);
    } else {
      classSet.delete(cls);
    }
  },
  has: (cls) => classSet.has(cls)
};
var guardClassSet = /* @__PURE__ */ new Set();
var prevDoc = globalThis.document;
globalThis.document = {
  body: {
    classList: mockClassList,
    appendChild(el) {
      createdGuard = el;
    }
  },
  getElementById: (id) => id === "portrait-orientation-guard" ? createdGuard : null,
  createElement: () => ({
    _html: "",
    set innerHTML(v) {
      this._html = v;
      guardClassSet.add("portrait-orientation-guard");
    },
    get firstElementChild() {
      return {
        classList: {
          toggle(c, force) {
            if (force) guardClassSet.add(c);
            else guardClassSet.delete(c);
          }
        },
        setAttribute() {
        },
        querySelector: () => null
      };
    }
  })
};
syncMobileOrientationUi({
  width: 390,
  height: 844,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5
});
assert(classSet.has("is-smartphone") && classSet.has("is-mobile-portrait-locked") && !classSet.has("is-mobile-landscape"), "\u0E15\u0E34\u0E14\u0E04\u0E25\u0E32\u0E2A is-smartphone \u0E41\u0E25\u0E30 is-mobile-portrait-locked \u0E43\u0E19\u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07");
assert(guardClassSet.has("is-visible"), "Overlay \u0E41\u0E2A\u0E14\u0E07\u0E04\u0E25\u0E32\u0E2A is-visible \u0E43\u0E19\u0E41\u0E19\u0E27\u0E15\u0E31\u0E49\u0E07");
syncMobileOrientationUi({
  width: 844,
  height: 390,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5
});
assert(classSet.has("is-smartphone") && classSet.has("is-mobile-landscape") && !classSet.has("is-mobile-portrait-locked"), "\u0E2A\u0E25\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19 is-mobile-landscape \u0E41\u0E25\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19");
assert(!guardClassSet.has("is-visible"), "\u0E0B\u0E48\u0E2D\u0E19 Overlay \u0E17\u0E31\u0E19\u0E17\u0E35\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E38\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19");
if (prevDoc === void 0) {
  delete globalThis.document;
} else {
  globalThis.document = prevDoc;
}
console.log("\n======================================================================");
console.log("  \u{1F389} \u0E1C\u0E48\u0E32\u0E19\u0E01\u0E32\u0E23\u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E21\u0E32\u0E23\u0E4C\u0E17\u0E42\u0E1F\u0E19\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19 Phase 1 \u0E04\u0E23\u0E1A 100%!  ");
console.log("======================================================================");
