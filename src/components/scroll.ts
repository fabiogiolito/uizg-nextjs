/** Like scrollIntoView({ block: "nearest", inline: "nearest" }), but scrolls only the closest scrollable
    ancestor, never the page, so a component mounting with an active item doesn't move the page. */
export function scrollIntoNearest(el: HTMLElement | null | undefined) {
  let box = el?.parentElement;
  while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY + getComputedStyle(box).overflowX)) box = box.parentElement;
  if (!el || !box || box === document.documentElement || box === document.body) return;
  const e = el.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  if (e.top < b.top) box.scrollTop -= b.top - e.top;
  else if (e.bottom > b.bottom) box.scrollTop += e.bottom - b.bottom;
  if (e.left < b.left) box.scrollLeft -= b.left - e.left;
  else if (e.right > b.right) box.scrollLeft += e.right - b.right;
}
