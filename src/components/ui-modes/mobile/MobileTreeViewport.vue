<script>
function fingerDistance(touches) {
  return Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
}

export default {
  name: "MobileTreeViewport",
  mounted() {
    if (this.$mobileUI.isPortraitMobile) {
      const tree = this.$el.firstElementChild;
      this.scale = Math.max(0.55, Math.min(1, this.$el.clientWidth / Math.max(1, tree.offsetWidth)));
      tree.style.zoom = this.scale;
    }
  },
  methods: {
    startPinch(event) {
      if (event.touches.length === 2) this.pinchDistance = fingerDistance(event.touches);
    },
    movePinch(event) {
      if (event.touches.length !== 2 || !this.pinchDistance) return;
      event.preventDefault();
      const distance = fingerDistance(event.touches);
      const viewport = this.$el;
      const midpoint = (event.touches[0].clientX + event.touches[1].clientX) / 2 - viewport.getBoundingClientRect().left;
      const next = Math.max(0.55, Math.min(1.6, this.scale * distance / this.pinchDistance));
      const scroll = (viewport.scrollLeft + midpoint) * next / this.scale - midpoint;
      this.scale = next;
      this.pinchDistance = distance;
      viewport.firstElementChild.style.zoom = next;
      viewport.scrollLeft = scroll;
    },
    endPinch() {
      this.pinchDistance = 0;
    }
  },
  render(createElement) {
    const children = this.$slots.default;
    if (!this.$mobileUI.isPortraitMobile) return children.find(node => node.tag);
    return createElement("div", {
      class: "mobile-tree-viewport",
      attrs: { "data-no-tab-swipe": "" },
      on: {
        touchstart: this.startPinch,
        touchmove: this.movePinch,
        touchend: this.endPinch,
        touchcancel: this.endPinch,
      },
    }, children);
  },
};
</script>
