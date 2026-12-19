// ============================================================
// content/masking.js — Hiding and masking engine
// Hides or masks opponent/self elements according to the Extra Settings
// toggles. The "hideSettings" state lives in main.js; the functions in this
// file read that state at runtime.
// ============================================================

// Classifies a player element as self/opponent. On the game screen each
// player sits inside a .player-component container: player-top = opponent,
// player-bottom = self. The .rating-score-rating check is a fallback for
// older layouts.
function classifySide(el) {
  const comp = el.closest(".player-component");
  if (comp) {
    if (comp.classList.contains("player-bottom")) return "self";
    if (comp.classList.contains("player-top")) return "opponent";
  }
  let node = el.parentElement;
  for (let i = 0; node && i < 6; i++, node = node.parentElement) {
    if (node.querySelector(".rating-score-rating")) return "self";
  }
  return "opponent"; // assumed opponent when it cannot be determined
}

// Hides/shows elements that must be removed entirely, such as flags and
// league badges. (.cplus-hidden is defined in content.css.)
function setHidden(el, hide) {
  el.classList.toggle("cplus-hidden", Boolean(hide));
}

// ---------- Text masking ----------

// Stores the original text in the dataset and shows the masked version.
// If the site refreshes the text (e.g. an end-of-game rating change) the
// stored original is updated as well, so the latest value is restored when
// the toggle is turned off. Skips writing when the value already matches
// the mask -> prevents observer loops.
function maskText(el, maskFn) {
  const current = el.textContent;
  if (el.dataset.cplusOrig === undefined) {
    el.dataset.cplusOrig = current;
  } else {
    const knownMasked = el.dataset.cplusMask;
    if (current !== el.dataset.cplusOrig && current !== knownMasked) {
      el.dataset.cplusOrig = current;
    }
  }
  const masked = maskFn(el.dataset.cplusOrig);
  el.dataset.cplusMask = masked;
  if (current !== masked) el.textContent = masked;
}

function unmaskText(el) {
  if (el.dataset.cplusOrig !== undefined) {
    el.textContent = el.dataset.cplusOrig;
    delete el.dataset.cplusOrig;
    delete el.dataset.cplusMask;
  }
}

// Replaces digits with ?: "(593)" -> "(???)"
const ratingMask = (text) => text.replace(/\d/g, "?");

// ---------- Fake names ----------

// Real name -> fake name mapping; the same opponent keeps the same name for the session
const pseudoMap = new Map();

function parseList(value, separator) {
  return (value || "").split(separator).map((s) => s.trim()).filter(Boolean);
}

function pseudoFor(original) {
  if (!pseudoMap.has(original)) {
    const list = parseList(hideSettings.pseudoNames, ",");
    pseudoMap.set(
      original,
      list.length ? list[Math.floor(Math.random() * list.length)] : "###SecretUser###"
    );
  }
  return pseudoMap.get(original);
}

// ---------- Avatar masking ----------

// Real avatar src -> mask src mapping
const avatarMap = new Map();

function avatarFor(original) {
  if (!avatarMap.has(original)) {
    const list = parseList(hideSettings.avatarUrls, "\n");
    avatarMap.set(
      original,
      list.length ? list[Math.floor(Math.random() * list.length)]
                  : chrome.runtime.getURL("HiddenAvatar.png")
    );
  }
  return avatarMap.get(original);
}

// The user's own name/avatar in streamer mode: comes from the settings;
// when left empty, falls back to the same defaults as for opponents.
function selfNameFor(original) {
  const custom = (hideSettings.selfName || "").trim();
  return custom || pseudoFor(original);
}

function selfAvatarFor(original) {
  const custom = (hideSettings.selfAvatarUrl || "").trim();
  return custom || avatarFor(original);
}

function maskAvatar(img, resolveMask) {
  const currentSrc = img.getAttribute("src") || "";
  if (img.dataset.cplusOrigSrc === undefined) {
    img.dataset.cplusOrigSrc = currentSrc;
    img.dataset.cplusOrigSrcset = img.getAttribute("srcset") || "";
    img.dataset.cplusOrigAlt = img.getAttribute("alt") || "";
  } else {
    const knownMasked = img.dataset.cplusMask;
    if (currentSrc !== img.dataset.cplusOrigSrc && currentSrc !== knownMasked) {
      // If the site refreshed the avatar, store the new real value
      img.dataset.cplusOrigSrc = currentSrc;
      img.dataset.cplusOrigSrcset = img.getAttribute("srcset") || "";
    }
  }
  const target = resolveMask(img.dataset.cplusOrigSrc);
  if (img.hasAttribute("srcset")) img.dataset.cplusOrigSrcset = img.getAttribute("srcset");
  if (img.alt) img.dataset.cplusOrigAlt = img.alt;
  img.dataset.cplusMask = target;
  if (currentSrc !== target) img.src = target;
  img.removeAttribute("srcset");
  if (img.alt) img.alt = "";
}

function unmaskAvatar(img) {
  if (img.dataset.cplusOrigSrc === undefined) return;
  img.src = img.dataset.cplusOrigSrc;
  if (img.dataset.cplusOrigSrcset) img.setAttribute("srcset", img.dataset.cplusOrigSrcset);
  if (img.dataset.cplusOrigAlt) img.alt = img.dataset.cplusOrigAlt;
  delete img.dataset.cplusMask;
  delete img.dataset.cplusOrigSrc;
  delete img.dataset.cplusOrigSrcset;
  delete img.dataset.cplusOrigAlt;
}

// ---------- Application ----------

// Some layouts render names as bare text next to a badge or within a link.
// Keep the original text node so masking never removes the site's child elements.
const nameCopies = new WeakMap();
let maskingCopies = false;

function maskCopy(node, transform) {
  const old = nameCopies.get(node);
  const original = old && node.data === old.masked ? old.original : node.data;
  const masked = transform(original);
  if (node.data !== masked) node.data = masked;
  if (original !== masked) nameCopies.set(node, { original, masked });
  else nameCopies.delete(node);
}

function maskNameCopies(aliases, settings) {
  const coach = location.pathname.includes("/play/coach");
  const analysis = location.pathname.includes("/analysis/");
  if ((!coach && !analysis && !maskingCopies) || !document.body) return;

  if (!maskingCopies && !settings.streamer && !settings.hideOppName) return;
  maskingCopies = (coach || analysis) && (settings.streamer || settings.hideOppName);

  if (settings.streamer) {
    const account = document.querySelector('nav a[href*="/member/"], #sb a[href*="/member/"], [class*="nav" i] a[href*="/member/"]');
    const username = account?.pathname.split("/member/")[1]?.split("/")[0];
    if (username && !aliases.has(username.toLowerCase())) {
      aliases.set(username.toLowerCase(), selfNameFor(username));
    }
  }

  const lookup = name => aliases.get(name.toLowerCase()) || name;
  const title = document.querySelector("title")?.firstChild;
  if (title && analysis) maskCopy(title, text => text.replace(/[\w-]+/g, lookup));

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const name = node.data.trim();
    if (!name || (!nameCopies.has(node) && !aliases.has(name.toLowerCase()))) continue;
    if (node.parentElement.closest("script, style, textarea, [contenteditable], [data-cplus-mask]")) continue;
    maskCopy(node, text => {
      const original = text.trim();
      const alias = lookup(original);
      return text.replace(original, () => alias);
    });
  }
}

// Applies the current settings to all target elements
function applyHiding() {
  const s = hideSettings;

  // Reuse the same aliases for the board, review table and tab title.
  const aliases = new Map();
  document.querySelectorAll(playerNames).forEach(el => {
    if (!el.textContent.trim()) return;
    const isSelf = classifySide(el) === "self";
    if (isSelf ? s.streamer : s.hideOppName) {
      maskText(el, isSelf ? selfNameFor : pseudoFor);
      aliases.set(el.dataset.cplusOrig.trim().toLowerCase(), el.dataset.cplusMask);
    } else {
      unmaskText(el);
    }
  });

  maskNameCopies(aliases, s);

  // Tagline ratings: "(593)" -> "(???)"
  // Self: "Hide my rating" works independently of streamer mode
  document.querySelectorAll(playerRatings).forEach((el) => {
    // Never overwrite a container that also holds a username or badge.
    if (el.childElementCount) return;
    const isSelf = classifySide(el) === "self";
    const mask = isSelf ? s.hideSelfRating : s.hideOppRating;
    if (mask) maskText(el, ratingMask);
    else unmaskText(el);
  });

  // Flags: hidden entirely
  document.querySelectorAll(".cc-country-flag-component").forEach((el) => {
    const isSelf = classifySide(el) === "self";
    setHidden(el, isSelf ? s.streamer : s.hideOppFlag);
  });

  // Avatars: masked with HiddenAvatar.png or the URLs the user entered
  document.querySelectorAll(".player-avatar img.cc-avatar-img").forEach((img) => {
    const isSelf = classifySide(img) === "self";
    const mask = isSelf ? s.streamer : s.hideOppAvatar;
    if (mask) maskAvatar(img, isSelf ? selfAvatarFor : avatarFor);
    else unmaskAvatar(img);
  });

  // End-of-game score blocks: the real rating (.rating-score-rating) and
  // the change indicator (.rating-score-change) inside the newly appearing
  // .player-game-over-component. The change indicator (+8/-8) is hidden
  // entirely because it leaks information.
  document.querySelectorAll(".player-game-over-component").forEach((block) => {
    const isSelf = classifySide(block) === "self";
    const mask = isSelf ? s.hideSelfRating : s.hideOppRating;

    const ratingEl = block.querySelector(".rating-score-rating");
    if (ratingEl) {
      if (mask) maskText(ratingEl, ratingMask);
      else unmaskText(ratingEl);
    }
    const changeEl = block.querySelector(".rating-score-change");
    if (changeEl) setHidden(changeEl, mask);
  });

  // The rating card in the game-over modal: the modal always shows the
  // user's own rating. Frame-by-frame changes during the count-up animation
  // are also caught by the text observer.
  const hideSelfRating = s.hideSelfRating;
  document
    .querySelectorAll(".game-over-stat-card-component.game-over-stat-card-rating")
    .forEach((card) => {
      const valueEl = card.querySelector(".game-over-stat-card-value");
      if (valueEl) {
        if (hideSelfRating) maskText(valueEl, ratingMask);
        else unmaskText(valueEl);
      }
      const deltaEl = card.querySelector(".game-over-stat-card-delta");
      if (deltaEl) setHidden(deltaEl, hideSelfRating);
    });

  // League/trophy card in the dual-stat game-over modal (reveals league rank
  // and trophies). Hidden under streamer mode like the tagline league badge.
  document.querySelectorAll(".game-over-stat-card-component").forEach((card) => {
    if (card.querySelector(".game-over-stats-leagueIcon")) {
      setHidden(card, s.streamer);
    }
  });

  // League badge (legacy layout)
  document.querySelectorAll(".league-score-component").forEach((el) => {
    setHidden(el, s.streamer);
  });
}

const playerNames = '.player-component :is([data-test-element="user-tagline-username"], .user-tagline-compact-username)';
// Rating colors and class suffixes vary across board and review layouts.
const playerRatings = '.cc-user-rating-white, .player-component [class*="rating" i], .player-component [data-test-element*="rating" i]';
// Observe only while privacy settings are active. Ignore clock text updates.
const privacyTargets = playerRatings + ', ' + playerNames + ', title, .player-avatar, .player-game-over-component, .game-over-stat-card-component';
const hideObserver = new MutationObserver((records) => {
  for (const record of records) {
    const el = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
    if (record.type === "attributes" && !el.matches("img.cc-avatar-img")) continue;
    if (record.type !== "attributes" && !nameCopies.has(record.target) && !el?.closest(privacyTargets) &&
        !(maskingCopies && record.type === "childList" && el?.firstChild?.nodeType === Node.TEXT_NODE) &&
        !Array.from(record.addedNodes).some(node => node.nodeType === Node.ELEMENT_NODE)) continue;
    refreshPrivacy();
    break;
  }
});

let maskingActive = false;
function refreshPrivacy() {
  const enabled = HIDE_KEYS.some(key => hideSettings[key]);
  hideObserver.disconnect();
  if (enabled || maskingActive) applyHiding();
  maskingActive = enabled;
  if (enabled) {
    hideObserver.observe(document.documentElement, {
      subtree: true, childList: true, characterData: true,
      attributeFilter: ["src", "srcset", "alt"],
    });
  }
}
