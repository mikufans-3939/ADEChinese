import Vue from "vue";
import VTooltip from "v-tooltip";
import { Capacitor } from "@capacitor/core";

const layoutKey = "ade_ios_portrait_ui";
const collapsedKey = "ade_ios_action_bar_collapsed";
const portrait = window.matchMedia("(max-width: 520px) and (orientation: portrait)");
const desktopTooltipTrigger = VTooltip.options.defaultTrigger;

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // The preference still works for this session.
  }
}

export const mobileUI = Vue.observable({
  isIOS: Capacitor.getPlatform() === "ios",
  enabled: readPreference(layoutKey) !== "false",
  actionBarCollapsed: readPreference(collapsedKey) === "true",
  isPortraitMobile: false,
});

function updateLayout() {
  mobileUI.isPortraitMobile = mobileUI.isIOS && mobileUI.enabled && portrait.matches;
  document.documentElement.classList.toggle("ios-mobile-layout", mobileUI.isPortraitMobile);
  VTooltip.options.defaultTrigger = mobileUI.isPortraitMobile ? "click" : desktopTooltipTrigger;
}

export function toggleMobileLayout() {
  mobileUI.enabled = !mobileUI.enabled;
  savePreference(layoutKey, mobileUI.enabled);
  updateLayout();
}

export function toggleMobileActionBar() {
  mobileUI.actionBarCollapsed = !mobileUI.actionBarCollapsed;
  savePreference(collapsedKey, mobileUI.actionBarCollapsed);
}

Vue.prototype.$mobileUI = mobileUI;
if (mobileUI.isIOS) {
  window.addEventListener("resize", updateLayout);
  window.addEventListener("orientationchange", updateLayout);
  updateLayout();
}
