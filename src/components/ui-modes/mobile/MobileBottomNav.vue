<script>
const appearance = {
  dimensions: ["维度", "cubes", "#7ee0ad"],
  automation: ["自动", "gears", "#b2bfff"],
  challenges: ["挑战", "flag", "#ff98a7"],
  infinity: ["无限", "infinity", "#ffb56f"],
  eternity: ["永恒", "hourglass-half", "#d1a8ff"],
  reality: ["现实", "gem", "#8acaff"],
  celestials: ["天神", "star", "#e7bcff"],
  endgame: ["终局", "circle-notch", "#ff9abb"],
  cdexpansion: ["天界扩展", "expand", "#a2cdff"],
  divinity: ["神性", "crown", "#ffe187"],
  universes: ["宇宙", "globe", "#99d8ff"],
  achievements: ["成就", "trophy", "#ffdc8f"],
  statistics: ["统计", "chart-column", "#9fded2"],
  options: ["选项", "sliders", "#c3cadd"],
  shop: ["商店", "cart-shopping", "#fbb6ca"],
};

export default {
  name: "MobileBottomNav",
  data: () => ({ tabs: [] }),
  computed: {
    active() { return this.$viewModel.tab; }
  },
  watch: {
    active: "centerActive",
    tabs: "centerActive"
  },
  methods: {
    update() {
      const tabs = Tabs.newUI.filter(tab => tab.isAvailable).map(tab => {
        const [label, icon, color] = appearance[tab.key] ?? [tab.name, "circle", "#c3cadd"];
        return { key: tab.key, label, icon, color, notification: tab.hasNotification };
      });
      if (JSON.stringify(tabs) !== JSON.stringify(this.tabs)) this.tabs = tabs;
    },
    selectTab(key) {
      if (key !== this.active && Tab[key].isAvailable) Tab[key].show(true);
    },
    centerActive() {
      this.$nextTick(() => this.$el.querySelector("[aria-current='page']")
        ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }));
    }
  }
};
</script>

<template>
  <nav
    class="mobile-bottom-nav mobile-rail"
    aria-label="游戏主导航"
  >
    <button
      v-for="tab in tabs"
      :key="tab.key"
      type="button"
      :style="{ '--tab-color': tab.color }"
      :aria-current="tab.key === active ? 'page' : null"
      :aria-label="tab.label + (tab.notification ? '，有新内容' : '')"
      @click="selectTab(tab.key)"
    >
      <i
        :class="'fas fa-' + tab.icon"
        aria-hidden="true"
      />
      <span>{{ tab.label }}</span>
      <span
        v-if="tab.notification"
        class="mobile-nav-dot"
        aria-hidden="true"
      />
    </button>
  </nav>
</template>
