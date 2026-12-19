// Shared by the appearance preview and the content script.
const BOARD_DEFAULTS = { moveTint: "", hintTint: "", wallpaperDim: 45 };
const WALLPAPER_KEY = "boardWallpaper";

function paintBoard(target, options) {
  for (const key of ["moveTint", "hintTint"]) {
    const valid = /^#[0-9a-f]{6}$/i.test(options[key]);
    target.toggleAttribute("data-cplus-" + key.toLowerCase(), valid);
    if (valid) target.style.setProperty("--cplus-" + key, options[key]);
    else target.style.removeProperty("--cplus-" + key);
  }
  const dim = Number(options.wallpaperDim);
  target.style.setProperty("--cplus-dim", (Number.isFinite(dim) ? Math.min(100, Math.max(0, dim)) : 45) + "%");
}

function paintWallpaper(target, image) {
  const valid = typeof image === "string" && /^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(image);
  target.toggleAttribute("data-cplus-wallpaper", valid);
  if (valid) target.style.setProperty("--cplus-wallpaper", 'url("' + image + '")');
  else target.style.removeProperty("--cplus-wallpaper");
}
