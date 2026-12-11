<script>
import { toggleMobileActionBar } from "@/utils/mobile-ui";

const celestial = () => player.options.simpleHotkeysCelestialMode;
const actions = [
  { key: "M", name: "购买最大", available: () => true, run: () => (celestial() ? CelestialDimensions.buyMax() : maxAll()) },
  { key: "S", name: "维度献祭", available: () => Sacrifice.isVisible, run: () => sacrificeBtnClick() },
  { key: "D", name: "维度提升", available: () => celestial() || DimBoost.canBeBought,
    run: () => (celestial() ? manualRequestCelestialDimensionBoost(true) : manualRequestDimensionBoost(true)) },
  { key: "G", name: "物质星系", available: () => celestial() || Galaxy.canBeBought,
    run: () => (celestial() ? manualRequestCelestialGalaxyReset(true) : manualRequestGalaxyReset(true)) },
  { key: "C", name: "大坍缩", available: () => Player.canCrunch || PlayerProgress.infinityUnlocked(),
    run: () => {
      if (celestial()) manualCelestialCrunchResetRequest();
      else if (PlayerProgress.infinityUnlocked()) manualBigCrunchResetRequest();
      else Modal.bigCrunch.show();
    } },
  { key: "R", name: "复制器星系", available: () => Replicanti.areUnlocked, run: () => replicantiGalaxyRequest() },
  { key: "E", name: "永恒", available: () => Player.canEternity || PlayerProgress.eternityUnlocked(),
    run: () => (celestial() ? celestialEternityResetRequest() : eternityResetRequest()) },
  { key: "L", name: "时间膨胀", available: () => PlayerProgress.dilationUnlocked(),
    run: () => startDilatedEternityRequest() },
  { key: "Y", name: "现实", available: () => !Slabdrill.isCursed &&
      (PlayerProgress.realityUnlocked() || isRealityAvailable()), run: () => requestManualReality() },
  { key: "N", name: "终局", available: () => PlayerProgress.endgameUnlocked(), run: () => Endgame.hotkeyReset() },
  { key: "O", name: "凝聚", available: () => PlayerProgress.condenseUnlocked(), run: () => resetForDivineStars() },
  { key: "V", name: "超新星", available: () => PlayerProgress.supernovaUnlocked(), run: () => supernovaResetRequest() },
];

export default {
  name: "MobileBottomActionBar",
  data: () => ({ availableActions: [], lockedKeys: [], lockMode: false, holdingKey: null }),
  mounted() {
    window.addEventListener("blur", this.stopHold);
    document.addEventListener("visibilitychange", this.stopHold);
  },
  beforeDestroy() {
    this.stopHold();
    clearInterval(this.lockTimer);
    window.removeEventListener("blur", this.stopHold);
    document.removeEventListener("visibilitychange", this.stopHold);
  },
  methods: {
    toggleMobileActionBar,
    update() {
      const availableActions = actions.filter(action => action.available());
      if (availableActions.map(action => action.key).join() !== this.availableActions.map(action => action.key).join()) {
        this.availableActions = availableActions;
      }
    },
    isPaused() {
      return document.hidden || Modal.isOpen || Quote.isOpen || Quote.isHistoryOpen ||
        document.activeElement?.matches("input, textarea, select, [contenteditable], .CodeMirror *");
    },
    perform(action) {
      if (!action.available() || this.isPaused()) return;
      action.run();
      if (Modal.isOpen || Quote.isOpen) {
        this.stopHold();
        if (this.lockedKeys.includes(action.key)) this.toggleLock(action.key);
      }
    },
    toggleLock(key) {
      this.lockedKeys = this.lockedKeys.includes(key) ? this.lockedKeys.filter(item => item !== key)
        : [...this.lockedKeys, key];
      clearInterval(this.lockTimer);
      if (this.lockedKeys.length) {
        this.lockTimer = setInterval(() => {
          for (const action of this.availableActions) {
            if (this.lockedKeys.includes(action.key) && action.key !== this.holdingKey) this.perform(action);
          }
        }, 100);
      }
    },
    clickAction(action, event) {
      if (event.detail !== 0 && this.suppressClick === action.key) {
        this.suppressClick = null;
        return;
      }
      if (this.lockMode || this.lockedKeys.includes(action.key)) this.toggleLock(action.key);
      else this.perform(action);
    },
    startHold(action, event) {
      if (!event.isPrimary || event.button !== 0) return;
      this.stopHold();
      this.suppressClick = null;
      if (this.lockMode || this.lockedKeys.includes(action.key)) return;
      this.holdingKey = action.key;
      this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      this.holdDelay = setTimeout(() => {
        this.suppressClick = action.key;
        this.perform(action);
        if (this.holdingKey === action.key) this.holdTimer = setInterval(() => this.perform(action), 60);
      }, 325);
    },
    moveHold(event) {
      if (this.pointer?.id !== event.pointerId) return;
      if (Math.hypot(event.clientX - this.pointer.x, event.clientY - this.pointer.y) > 9) {
        this.suppressClick = this.holdingKey;
        this.stopHold();
      }
    },
    stopHold() {
      clearTimeout(this.holdDelay);
      clearInterval(this.holdTimer);
      this.pointer = null;
      this.holdingKey = null;
    },
  },
};
</script>

<template>
  <div
    class="mobile-actions"
    :class="{ 'mobile-actions--collapsed': $mobileUI.actionBarCollapsed }"
    aria-label="快捷操作"
  >
    <template v-if="!$mobileUI.actionBarCollapsed">
      <button
        type="button"
        class="mobile-action-lock"
        aria-label="切换锁定模式"
        :aria-pressed="lockMode ? 'true' : 'false'"
        @click="lockMode = !lockMode"
      >
        <i
          :class="lockMode ? 'fas fa-lock' : 'fas fa-lock-open'"
          aria-hidden="true"
        />
      </button>
      <div class="mobile-action-rail mobile-rail">
        <button
          v-for="action in availableActions"
          :key="action.key"
          type="button"
          class="mobile-action"
          :aria-pressed="lockedKeys.includes(action.key) ? 'true' : 'false'"
          :aria-label="action.name"
          :title="action.name"
          @click="clickAction(action, $event)"
          @pointerdown="startHold(action, $event)"
          @pointermove="moveHold"
          @pointerup="stopHold"
          @pointerleave="stopHold"
          @pointercancel="stopHold"
          @contextmenu.prevent
        >
          <strong>{{ action.key }}</strong>
          <span>{{ action.name }}</span>
        </button>
      </div>
    </template>
    <button
      type="button"
      class="mobile-action-collapse"
      :aria-expanded="!$mobileUI.actionBarCollapsed"
      :aria-label="$mobileUI.actionBarCollapsed ? '展开快捷栏' : '折叠快捷栏'"
      @click="toggleMobileActionBar"
    >
      <i
        :class="$mobileUI.actionBarCollapsed ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"
        aria-hidden="true"
      />
      <span v-if="$mobileUI.actionBarCollapsed">快捷键{{ lockedKeys.length ? ' · ' + lockedKeys.length : '' }}</span>
    </button>
  </div>
</template>
