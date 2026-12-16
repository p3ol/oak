const GAP = 6;

const placePanel = (panel: HTMLElement) => {
  const button = panel.parentElement
    ?.querySelector<HTMLElement>(':scope > .ck-dropdown__button');

  if (!button) {
    return;
  }

  const anchor = button.getBoundingClientRect();
  const { width, height } = panel.getBoundingClientRect();
  const { clientWidth, clientHeight } = panel.ownerDocument.documentElement;
  const above = anchor.bottom + GAP + height > clientHeight &&
    anchor.top - GAP - height >= 0;

  panel.style.top = `${above ? anchor.top - GAP - height : anchor.bottom + GAP}px`;
  panel.style.left =
    `${Math.max(GAP, Math.min(anchor.left, clientWidth - width - GAP))}px`;
};

export const positionDropdownPanels = (root: HTMLElement) => {
  const win = root.ownerDocument.defaultView;
  const getPanels = () => Array.from(
    root.querySelectorAll<HTMLElement>('.ck-dropdown__panel-visible')
  );
  const update = () => getPanels().forEach(placePanel);
  const resizeObserver = new ResizeObserver(update);
  const mutationObserver = new MutationObserver(() => {
    resizeObserver.disconnect();
    getPanels().forEach(panel => {
      resizeObserver.observe(panel);
      placePanel(panel);
    });
  });

  mutationObserver.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
  win?.addEventListener('scroll', update, true);
  win?.addEventListener('resize', update);

  return () => {
    mutationObserver.disconnect();
    resizeObserver.disconnect();
    win?.removeEventListener('scroll', update, true);
    win?.removeEventListener('resize', update);
  };
};
