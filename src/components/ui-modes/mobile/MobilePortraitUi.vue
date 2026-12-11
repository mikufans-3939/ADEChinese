<script>
import BigCrunchButton from "../prestige-header/BigCrunchButton";
import CelestialCrunchButton from "../prestige-header/CelestialCrunchButton";
import CelestialEternityButton from "../prestige-header/CelestialEternityButton";
import CondenseButton from "../prestige-header/CondenseButton";
import EndgameButton from "../prestige-header/EndgameButton";
import EternityButton from "../prestige-header/EternityButton";
import RealityButton from "../prestige-header/RealityButton";
import SupernovaButton from "../prestige-header/SupernovaButton";
import ArmageddonButton from "../../tabs/celestial-pelle/ArmageddonButton";
import DivinityButton from "../DivinityButton";
import HeaderTickspeedInfo from "../HeaderTickspeedInfo";
import NullifyButton from "../NullifyButton";
import NewsTicker from "../NewsTicker";
import SaveTimer from "../../SaveTimer";

import { toggleMobileLayout } from "@/utils/mobile-ui";
import MobileBottomActionBar from "./MobileBottomActionBar";
import MobileBottomNav from "./MobileBottomNav";

const swipeExclusions = [
  "input", "textarea", "select", "[contenteditable]", "svg", "canvas", ".CodeMirror",
  "[draggable='true']", "[data-no-tab-swipe]", "[class*='glyph']", ".vis-network", ".splitter",
  ".l-time-study-tree", ".l-endgame-mastery-tree"
].join(",");

export default {
  name: "MobilePortraitUi",
  components: {
    BigCrunchButton, CelestialCrunchButton, CelestialEternityButton, CondenseButton,
    EndgameButton, EternityButton, RealityButton, SupernovaButton, ArmageddonButton,
    DivinityButton, HeaderTickspeedInfo, NullifyButton, NewsTicker, SaveTimer, MobileBottomActionBar, MobileBottomNav
  },
  data() {
    return {
      antimatter: "", rate: "", flipped: false, subtabs: [], prestige: [],
      newsKey: false, forcedCrunch: false, divine: false, nullify: false
    };
  },
  computed: {
    activeSubtab() {
      return this.$viewModel.subtab;
    },
    activePage() {
      return `${this.$viewModel.tab}/${this.activeSubtab}`;
    },
    amountStyle() {
      return { fontSize: `${Math.max(15, Math.min(36, 430 / this.antimatter.length))}px` };
    }
  },
  watch: {
    activePage() {
      if (this.$refs.content) this.$refs.content.scrollTop = 0;
      this.centerSubtab();
    },
    subtabs: "centerSubtab"
  },
  methods: {
    toggleMobileLayout,
    update() {
      this.antimatter = format(Currency.antimatter.value, 2, 1);
      this.rate = format(Currency.antimatter.productionPerSecond, 2);
      this.flipped = player.universes.current === 2;
      this.newsKey = Pelle.isDoomed;
      this.forcedCrunch = !player.break && Player.canCrunch;
      this.divine = Pelle.isDoomed && player.antimatter.gte(DC.ENUMMAX);
      const voidState = player.endgame.largeHadronCollider.void;
      this.nullify = voidState.nullMatter.gte(DC.NUMMAX) && !voidState.nullified;
      const current = Tabs.current;
      const labels = current ? current.subtabs.filter(tab => tab.isAvailable)
        .map(tab => ({ key: tab.key, label: tab.name })) : [];
      if (JSON.stringify(labels) !== JSON.stringify(this.subtabs)) this.subtabs = labels;
      this.updatePrestige();
    },
    updatePrestige() {
      const prestige = [];
      if (!this.forcedCrunch && PlayerProgress.infinityUnlocked()) prestige.push("BigCrunchButton");
      if (PlayerProgress.eternityUnlocked() || Player.canEternity) prestige.push("EternityButton");
      if (!Pelle.isDoomed && (PlayerProgress.realityUnlocked() || TimeStudy.reality.isBought)) {
        prestige.push("RealityButton");
      }
      if (Pelle.isDoomed && !Pelle.hasGalaxyGenerator) prestige.push("ArmageddonButton");
      if (PlayerProgress.endgameUnlocked() && Pelle.hasGalaxyGenerator) prestige.push("EndgameButton");
      if (Alpha.isDestroyedForDisplay) prestige.push("CelestialCrunchButton", "CelestialEternityButton");
      if (PlayerProgress.condenseUnlocked()) prestige.push("CondenseButton");
      if (PlayerProgress.supernovaUnlocked()) prestige.push("SupernovaButton");
      if (prestige.join() !== this.prestige.join()) this.prestige = prestige;
    },
    crunch() {
      if (PlayerProgress.infinityUnlocked()) manualBigCrunchResetRequest();
      else Modal.bigCrunch.show();
    },
    showHelp() {
      Modal.h2p.show();
    },
    showInformation() {
      Modal.information.show();
    },
    selectSubtab(key) {
      const subtab = Tabs.current?.subtabs.find(tab => tab.key === key && tab.isAvailable);
      if (subtab && !subtab.isOpen) subtab.show(true);
    },
    centerSubtab() {
      this.$nextTick(() => this.$refs.subtabs?.querySelector("[aria-current='page']")
        ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }));
    },
    startSwipe(event) {
      this.cancelSwipe();
      if (event.touches.length !== 1 || Modal.isOpen || Quote.isOpen || event.target.closest?.(swipeExclusions)) return;
      for (let node = event.target; node && node !== this.$refs.content; node = node.parentElement) {
        if (node.scrollWidth > node.clientWidth + 1 && /auto|scroll/u.test(getComputedStyle(node).overflowX)) return;
      }
      const touch = event.touches[0];
      this.swipe = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
    },
    endSwipe(event) {
      const start = this.swipe;
      this.cancelSwipe();
      if (!start || Modal.isOpen || Quote.isOpen) return;
      const touch = Array.from(event.changedTouches).find(item => item.identifier === start.id);
      if (!touch) return;
      const dx = touch.clientX - start.x;
      if (Math.abs(dx) <= 65 || Math.abs(touch.clientY - start.y) >= 35) return;
      const index = this.subtabs.findIndex(tab => tab.key === this.activeSubtab);
      const next = this.subtabs[index + (dx < 0 ? 1 : -1)];
      if (next) this.selectSubtab(next.key);
    },
    cancelSwipe() {
      this.swipe = null;
    }
  },
};
</script>

<template>
  <div class="ios-mobile-layout mobile-portrait">
    <link
      rel="stylesheet"
      type="text/css"
      href="stylesheets/new-ui-styles.css"
    >
    <header class="mobile-status">
      <NewsTicker
        v-if="$viewModel.news"
        :key="newsKey"
      />
      <div class="mobile-resource">
        <div class="mobile-resource__caption">
          {{ flipped ? "正物质" : "反物质" }}
        </div>
        <strong
          :style="amountStyle"
          :title="antimatter"
        >{{ antimatter }}</strong>
        <div class="mobile-resource__rate">
          +{{ rate }} / 秒
        </div>
        <SaveTimer />
        <div class="mobile-status-tools">
          <button
            type="button"
            aria-label="游戏帮助"
            @click="showHelp"
          >
            <i
              class="fas fa-question"
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            aria-label="游戏信息"
            @click="showInformation"
          >
            <i
              class="fas fa-info"
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            class="mobile-layout-switch"
            aria-label="切换到原版布局"
            title="切换到原版布局"
            @click="toggleMobileLayout"
          >
            <i
              class="fas fa-table-columns"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
      <div
        v-if="prestige.length || forcedCrunch || divine || nullify"
        class="mobile-prestige mobile-rail"
      >
        <button
          v-if="forcedCrunch"
          type="button"
          class="o-primary-btn o-infinity-button"
          @click="crunch"
        >
          大坍缩
        </button>
        <DivinityButton v-if="divine" />
        <NullifyButton v-if="nullify" />
        <component
          :is="name"
          v-for="name in prestige"
          :key="name"
          :is-header="true"
        />
      </div>
    </header>
    <nav
      ref="subtabs"
      class="mobile-subtabs mobile-rail"
      aria-label="当前分类的页面"
    >
      <button
        v-for="tab in subtabs"
        :key="tab.key"
        type="button"
        :aria-current="tab.key === activeSubtab ? 'page' : null"
        @click="selectSubtab(tab.key)"
      >
        {{ tab.label }}
      </button>
    </nav>
    <main
      ref="content"
      class="mobile-content"
      @touchstart.passive="startSwipe"
      @touchend.passive="endSwipe"
      @touchcancel.passive="cancelSwipe"
    >
      <HeaderTickspeedInfo v-if="activePage === 'dimensions/antimatter'" />
      <slot />
    </main>
    <MobileBottomActionBar />
    <MobileBottomNav />
  </div>
</template>
