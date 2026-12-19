// Extra Settings page: opponent hide toggles, streamer mode and masking
// lists (fake names, avatar URLs).

// --- Boolean toggles ---
const HIDE_TOGGLES = [
  { input: "focusMode", key: "focusMode" },
  { input: "maskBoth", key: "maskBoth" },
  { input: "hideOppName",   key: "hideOppName" },
  { input: "hideOppRating", key: "hideOppRating" },
  { input: "hideOppFlag",   key: "hideOppFlag" },
  { input: "hideOppAvatar", key: "hideOppAvatar" },
  { input: "streamer",      key: "streamer" },
  { input: "hideSelfRating", key: "hideSelfRating" },
];

// --- Masking data (text) ---
const MASK_INPUTS = ["pseudoNames", "avatarUrls", "selfName", "selfAvatarUrl"];

const SAVE_DELAY = 400; // ms

function setupMaskList(input, stored, save) {
  const avatars = input.id === "avatarUrls";
  const separator = avatars ? "\n" : ",";
  const list = document.getElementById(input.id + "List");
  const count = document.getElementById(input.id + "Count");
  const split = text => text.split(separator).map(item => item.trim()).filter(Boolean);
  let items = split(stored);
  let saving = false;

  function validUrl(value) {
    return URL.canParse(value) && ["https:", "http:"].includes(new URL(value).protocol);
  }

  async function commit(next) {
    if (saving) return false;
    saving = true;
    const ok = await save(input.id, next.join(separator));
    saving = false;
    if (ok) {
      items = next;
      render();
    }
    return ok;
  }

  function render() {
    count.value = items.length;
    list.replaceChildren();
    items.forEach((value, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.title = value;
      button.setAttribute("aria-label", t("style.remove") + " " + value);
      if (avatars) {
        const tile = document.createElement("span");
        tile.className = "avatar-tile";
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        image.addEventListener("error", () => { image.src = "HiddenAvatar.png"; }, { once: true });
        image.src = validUrl(value) ? value : "HiddenAvatar.png";
        button.textContent = "×";
        tile.append(image, button);
        list.append(tile);
      } else {
        button.textContent = value;
        list.append(button);
      }
      button.addEventListener("click", async () => {
        if (await commit(items.filter((_, i) => i !== index))) input.focus();
      });
    });
  }

  input.addEventListener("input", () => input.setCustomValidity(""));
  input.addEventListener("keydown", async event => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    const draft = input.value;
    const entries = split(draft);
    if (!entries.length || saving) return;
    if (avatars && entries.some(value => !validUrl(value))) {
      input.setCustomValidity(t("extra.invalidAvatar"));
      input.reportValidity();
      return;
    }
    const next = items.concat([...new Set(entries)].filter(value => !items.includes(value)));
    if ((next.length === items.length || await commit(next)) && input.value === draft) {
      input.value = "";
    }
  });
  render();
}

async function init() {
  const error = document.getElementById("saveError");
  const failed = new Set();
  const pending = new Map();
  const saved = await chrome.storage.sync.get(
    HIDE_TOGGLES.map(t => t.key).concat(MASK_INPUTS)
  );

  async function save(key, value) {
    const el = document.getElementById(key);
    clearTimeout(pending.get(key));
    pending.delete(key);
    const toggle = el.type === "checkbox";
    value ??= toggle ? el.checked : el.value;
    if (toggle) el.disabled = true;
    try {
      if (value) await chrome.storage.sync.set({ [key]: value });
      else await chrome.storage.sync.remove(key);
      failed.delete(key);
      return true;
    } catch (err) {
      console.warn("Could not save privacy setting:", err);
      if (toggle) el.checked = !value;
      failed.add(key);
      error.textContent = t("privacy.saveError");
      return false;
    } finally {
      if (toggle) el.disabled = false;
      error.hidden = !failed.size;
    }
  }

  for (const { input, key } of HIDE_TOGGLES) {
    const toggle = document.getElementById(input);
    toggle.checked = Boolean(saved[key]);
    toggle.addEventListener("change", () => save(key));
  }

  for (const key of MASK_INPUTS) {
    const el = document.getElementById(key);
    const value = typeof saved[key] === "string" ? saved[key] : "";
    if (key === "pseudoNames" || key === "avatarUrls") {
      setupMaskList(el, value, save);
      continue;
    }
    el.value = value;
    el.addEventListener("input", () => {
      clearTimeout(pending.get(key));
      pending.set(key, setTimeout(() => save(key), SAVE_DELAY));
    });
    el.addEventListener("change", () => {
      if (pending.has(key)) save(key);
    });
  }

  function flush() {
    for (const key of pending.keys()) save(key);
  }
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flush();
  });
}

init().catch(err => {
  console.error("Could not load privacy settings:", err);
  const error = document.getElementById("saveError");
  error.textContent = t("privacy.saveError");
  error.hidden = false;
});
