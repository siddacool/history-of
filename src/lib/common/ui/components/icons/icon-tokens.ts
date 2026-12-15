export const iconTokens = {
  search: "search",
  settings: "settings",
  close: "close",
  clear: "close",
  zoomIn: "plus",
  zoomOut: "minus",
  fit: "fit",
  list: "list",
  download: "download",
  undo: "undo",
  redo: "redo",
  delete: "trash",
  edit: "edit",
  admin: "edit",
  link: "link",
  check: "check",
  bookmark: "bookmark",
  important: "star",
  chevronDown: "chevron-down",
  chevronUp: "chevron-up",
  sun: "sun",
  moon: "moon",
  monitor: "monitor",
} as const;

export type IconRole = keyof typeof iconTokens;
export type IconName = (typeof iconTokens)[IconRole];
