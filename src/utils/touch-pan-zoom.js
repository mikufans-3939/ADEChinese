function touchPosition(touches, svg) {
  const rect = svg.getBoundingClientRect();
  const first = touches[0];
  const second = touches[1] || first;
  return {
    x: (first.clientX + second.clientX) / 2 - rect.left,
    y: (first.clientY + second.clientY) / 2 - rect.top,
    distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
  };
}

export function createTouchPanZoom() {
  let previous = null;
  let start;
  let move;
  const end = () => {
    previous = null;
  };
  return {
    haltEventListeners: ["touchstart", "touchmove", "touchend", "touchcancel"],
    init({ svgElement, instance }) {
      start = event => {
        previous = touchPosition(event.touches, svgElement);
      };
      move = event => {
        const next = touchPosition(event.touches, svgElement);
        if (previous) {
          event.preventDefault();
          instance.panBy({ x: next.x - previous.x, y: next.y - previous.y });
          if (previous.distance && next.distance) instance.zoomAtPointBy(next.distance / previous.distance, next);
        }
        previous = next;
      };
      svgElement.addEventListener("touchstart", start, { passive: true });
      svgElement.addEventListener("touchmove", move, { passive: false });
      svgElement.addEventListener("touchend", end, { passive: true });
      svgElement.addEventListener("touchcancel", end, { passive: true });
    },
    destroy({ svgElement }) {
      svgElement.removeEventListener("touchstart", start);
      svgElement.removeEventListener("touchmove", move);
      svgElement.removeEventListener("touchend", end);
      svgElement.removeEventListener("touchcancel", end);
    },
  };
}
