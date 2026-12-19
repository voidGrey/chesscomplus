// Settings+ appearance controls
const boardPreview = document.getElementById("boardPreview");
const appearance = document.getElementById("appearance");
const wallpaper = document.getElementById("wallpaper");
const boardError = document.getElementById("boardError");

async function initAppearance() {
  const options = await chrome.storage.sync.get(BOARD_DEFAULTS);
  const local = await chrome.storage.local.get(WALLPAPER_KEY);
  paintWallpaper(boardPreview, local[WALLPAPER_KEY]);

  function render() {
    paintBoard(boardPreview, options);
    for (const key of Object.keys(BOARD_DEFAULTS)) {
      const input = document.getElementById(key);
      input.value = options[key] === "" ? input.defaultValue : options[key];
      const reset = document.querySelector('[data-reset="' + key + '"]');
      if (reset) reset.disabled = !options[key];
    }
    document.getElementById("dimValue").textContent = options.wallpaperDim + "%";
    const empty = !boardPreview.hasAttribute("data-cplus-wallpaper");
    document.getElementById("removeImage").disabled = empty;
    document.getElementById("wallpaperDim").disabled = empty;
  }

  async function save(key, value) {
    appearance.disabled = true;
    boardError.hidden = true;
    try {
      if (key === WALLPAPER_KEY) {
        if (value) await chrome.storage.local.set({ [key]: value });
        else await chrome.storage.local.remove(key);
        paintWallpaper(boardPreview, value);
      } else {
        await chrome.storage.sync.set({ [key]: value });
        options[key] = value;
      }
    } catch (err) {
      reportBoardError(err);
    } finally {
      render();
      appearance.disabled = false;
    }
  }

  for (const key of Object.keys(BOARD_DEFAULTS)) {
    const input = document.getElementById(key);
    const value = () => input.type === "range" ? input.valueAsNumber : input.value;
    input.addEventListener("input", () => {
      paintBoard(boardPreview, { ...options, [key]: value() });
      if (key === "wallpaperDim") document.getElementById("dimValue").textContent = value() + "%";
    });
    input.addEventListener("change", () => save(key, value()));
  }
  for (const btn of appearance.querySelectorAll("[data-reset]")) {
    btn.addEventListener("click", () => save(btn.dataset.reset, ""));
  }
  document.getElementById("removeImage").addEventListener("click", () => save(WALLPAPER_KEY, ""));
  wallpaper.addEventListener("change", async () => {
    const file = wallpaper.files[0];
    if (!file) return;
    appearance.disabled = true;
    try {
      if (file.size > 10 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        throw new Error("Expected a PNG, JPEG or WebP up to 10 MB");
      }
      const image = await createImageBitmap(file);
      const ratio = Math.min(1, 1920 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      await save(WALLPAPER_KEY, canvas.toDataURL("image/webp", 0.85));
    } catch (err) {
      reportBoardError(err);
    } finally {
      wallpaper.value = "";
      appearance.disabled = false;
    }
  });
  render();
  appearance.disabled = false;
}

function reportBoardError(err) {
  console.error("Board settings:", err);
  boardError.hidden = false;
}

initAppearance().catch(reportBoardError);
