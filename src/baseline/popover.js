(() => {
  "use strict";
  const trigger = document.querySelector(
    '[aria-controls="experiment-popover"]',
  );
  const panel = document.getElementById("experiment-popover");
  if (!trigger || !panel) return;

  function setOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }

  trigger.addEventListener("click", () => {
    setOpen(panel.hidden);
  });

  document.addEventListener("click", (event) => {
    if (
      !panel.hidden &&
      !panel.contains(event.target) &&
      !trigger.contains(event.target)
    ) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!panel.hidden && event.key === "Escape") {
      setOpen(false);
      trigger.focus();
    }
  });
})();
