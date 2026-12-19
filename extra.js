// Extra Settings page: opponent hide toggles, streamer mode and masking
// lists (fake names, avatar URLs).

// --- Sub-tabs ---
document.querySelectorAll(".subtab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".subtab").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
    });
    document.querySelectorAll(".panel").forEach((p) => {
      p.hidden = p.id !== btn.dataset.panel;
    });
  });
});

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

async function init() {
  const error = document.getElementById("saveError");
  const failed = new Set();
  const pending = new Map();
  const saved = await chrome.storage.sync.get(
    HIDE_TOGGLES.map(t => t.key).concat(MASK_INPUTS)
  );

  async function save(key, el) {
    clearTimeout(pending.get(key));
    pending.delete(key);
    const toggle = el.type === "checkbox";
    const value = toggle ? el.checked : el.value;
    if (toggle) el.disabled = true;
    try {
      if (value) await chrome.storage.sync.set({ [key]: value });
      else await chrome.storage.sync.remove(key);
      failed.delete(key);
    } catch (err) {
      console.warn("Could not save privacy setting:", err);
      if (toggle) el.checked = !value;
      failed.add(key);
      error.textContent = t("privacy.saveError");
    } finally {
      if (toggle) el.disabled = false;
      error.hidden = !failed.size;
    }
  }

  for (const { input, key } of HIDE_TOGGLES) {
    const toggle = document.getElementById(input);
    toggle.checked = Boolean(saved[key]);
    toggle.addEventListener("change", () => save(key, toggle));
  }

  for (const key of MASK_INPUTS) {
    const el = document.getElementById(key);
    el.value = saved[key] || "";
    el.addEventListener("input", () => {
      clearTimeout(pending.get(key));
      pending.set(key, setTimeout(() => save(key, el), SAVE_DELAY));
    });
    el.addEventListener("change", () => {
      if (pending.has(key)) save(key, el);
    });
  }

  function flush() {
    for (const key of pending.keys()) save(key, document.getElementById(key));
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
