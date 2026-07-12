(function () {
  "use strict";

  const THEME_KEY = "boxshadowgen-theme";
  const STATE_KEY = "boxshadowgen-state";
  const PRESETS_KEY = "boxshadowgen-presets";
  const MAX_LAYERS = 8;
  const MAX_HISTORY = 60;

  const BACKDROP_SWATCHES = [
    "#ffffff",
    "#eef1f6",
    "#e2e8f0",
    "#1e293b",
    "#0b1120",
    "#fef3c7",
  ];

  /* ================================
     DEFAULTS
     ================================ */

  /**
   * Returns a fresh single shadow layer with default values.
   * @return {object}
   */
  function defaultLayer() {
    return {
      inset: false,
      x: 0,
      y: 10,
      blur: 20,
      spread: 0,
      color: "#111827",
      opacity: 18,
      collapsed: false,
    };
  }

  /**
   * Returns a fresh copy of the default application state.
   * @return {object}
   */
  function defaultState() {
    return {
      layers: [defaultLayer()],
      hoverEnabled: false,
      hoverLayers: [],
      editTarget: "rest",
      transition: 200,
      shapeColor: "#ffffff",
      backdropColor: "#eef1f6",
      radius: 12,
      size: 180,
      surface: "card",
      format: "property",
      selector: "card",
    };
  }

  /* ================================
     PRESETS
     ================================ */
  const PRESETS = [
    {
      name: "Subtle",
      description: "A quiet lift for cards and inputs.",
      layers: [{ inset: false, x: 0, y: 1, blur: 3, spread: 0, color: "#000000", opacity: 12 }],
    },
    {
      name: "Soft Card",
      description: "Two-layer soft shadow for content cards.",
      layers: [
        { inset: false, x: 0, y: 2, blur: 4, spread: -1, color: "#000000", opacity: 12 },
        { inset: false, x: 0, y: 8, blur: 16, spread: -4, color: "#000000", opacity: 14 },
      ],
    },
    {
      name: "Layered Smooth",
      description: "Five diffused layers for a natural falloff.",
      layers: [
        { inset: false, x: 0, y: 1, blur: 2, spread: 0, color: "#0b1120", opacity: 8 },
        { inset: false, x: 0, y: 2, blur: 4, spread: 0, color: "#0b1120", opacity: 8 },
        { inset: false, x: 0, y: 5, blur: 10, spread: 0, color: "#0b1120", opacity: 9 },
        { inset: false, x: 0, y: 10, blur: 20, spread: 0, color: "#0b1120", opacity: 10 },
        { inset: false, x: 0, y: 18, blur: 36, spread: 0, color: "#0b1120", opacity: 11 },
      ],
    },
    {
      name: "Material 2dp",
      description: "Material Design elevation, umbra + penumbra + ambient.",
      layers: [
        { inset: false, x: 0, y: 3, blur: 1, spread: -2, color: "#000000", opacity: 20 },
        { inset: false, x: 0, y: 2, blur: 2, spread: 0, color: "#000000", opacity: 14 },
        { inset: false, x: 0, y: 1, blur: 5, spread: 0, color: "#000000", opacity: 12 },
      ],
    },
    {
      name: "Material 8dp",
      description: "Higher Material elevation for menus and dialogs.",
      layers: [
        { inset: false, x: 0, y: 5, blur: 5, spread: -3, color: "#000000", opacity: 20 },
        { inset: false, x: 0, y: 8, blur: 10, spread: 1, color: "#000000", opacity: 14 },
        { inset: false, x: 0, y: 3, blur: 14, spread: 2, color: "#000000", opacity: 12 },
      ],
    },
    {
      name: "Sharp",
      description: "Hard offset with no blur for a flat retro look.",
      layers: [{ inset: false, x: 6, y: 6, blur: 0, spread: 0, color: "#111827", opacity: 100 }],
    },
    {
      name: "Glow",
      description: "Centered colored glow with no offset.",
      layers: [{ inset: false, x: 0, y: 0, blur: 22, spread: 2, color: "#3b82f6", opacity: 55 }],
    },
    {
      name: "Inner Shadow",
      description: "A single inset shadow for recessed panels.",
      layers: [{ inset: true, x: 0, y: 2, blur: 6, spread: 0, color: "#000000", opacity: 22 }],
    },
    {
      name: "Pressed",
      description: "Inset pair for a pushed-in button state.",
      layers: [
        { inset: true, x: 0, y: 2, blur: 4, spread: 0, color: "#000000", opacity: 25 },
        { inset: true, x: 0, y: 6, blur: 10, spread: -2, color: "#000000", opacity: 15 },
      ],
    },
    {
      name: "Neumorphic",
      description: "Light + dark pair for soft UI. Match the shape to the backdrop.",
      layers: [
        { inset: false, x: 10, y: 10, blur: 22, spread: 0, color: "#a3b1c6", opacity: 60 },
        { inset: false, x: -10, y: -10, blur: 22, spread: 0, color: "#ffffff", opacity: 90 },
      ],
    },
    {
      name: "Border Ring",
      description: "Zero-blur spread that mimics a crisp outline.",
      layers: [{ inset: false, x: 0, y: 0, blur: 0, spread: 3, color: "#3b82f6", opacity: 45 }],
    },
    {
      name: "Floating",
      description: "Deep, wide shadow for modals and popovers.",
      layers: [
        { inset: false, x: 0, y: 4, blur: 6, spread: -2, color: "#0b1120", opacity: 12 },
        { inset: false, x: 0, y: 24, blur: 48, spread: -12, color: "#0b1120", opacity: 30 },
      ],
    },
  ];

  /* ================================
     COLOR HELPERS
     ================================ */

  /**
   * Expands shorthand hex and guarantees a valid #rrggbb value.
   * @param {string} hex
   * @return {string}
   */
  function normalizeHex(hex) {
    let value = String(hex || "").trim();
    if (value.charAt(0) !== "#") {
      value = `#${value}`;
    }
    if (value.length === 4) {
      value = `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
      return "#000000";
    }
    return value.toLowerCase();
  }

  /**
   * Converts a hex color and opacity percentage into a spaced rgba() string.
   * @param {string} hex
   * @param {number} opacityPct
   * @return {string}
   */
  function toRgba(hex, opacityPct) {
    const n = normalizeHex(hex);
    const r = parseInt(n.slice(1, 3), 16);
    const g = parseInt(n.slice(3, 5), 16);
    const b = parseInt(n.slice(5, 7), 16);
    const alpha = Math.round((opacityPct / 100) * 100) / 100;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  /**
   * Converts a hex color and opacity into a space-free rgba() string.
   * @param {string} hex
   * @param {number} opacityPct
   * @return {string}
   */
  function toRgbaCompact(hex, opacityPct) {
    return toRgba(hex, opacityPct).replace(/\s+/g, "");
  }

  /**
   * Returns a readable text color (#111827 or #ffffff) for a background hex.
   * @param {string} hex
   * @return {string}
   */
  function readableText(hex) {
    const n = normalizeHex(hex);
    const r = parseInt(n.slice(1, 3), 16);
    const g = parseInt(n.slice(3, 5), 16);
    const b = parseInt(n.slice(5, 7), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.6 ? "#111827" : "#ffffff";
  }

  /**
   * Resolves any CSS color string to a hex + opacity pair using the browser.
   * @param {string} input
   * @return {{hex: string, opacity: number}}
   */
  function resolveColor(input) {
    if (!input) {
      return { hex: "#000000", opacity: 100 };
    }
    const probe = document.createElement("span");
    probe.style.display = "none";
    probe.style.color = "";
    probe.style.color = String(input).trim();
    document.body.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    document.body.removeChild(probe);
    const match = computed.match(/rgba?\(([^)]+)\)/);
    if (!match) {
      return { hex: "#000000", opacity: 100 };
    }
    const parts = match[1].split(",").map((s) => parseFloat(s.trim()));
    const r = parts[0] || 0;
    const g = parts[1] || 0;
    const b = parts[2] || 0;
    const a = parts.length > 3 ? parts[3] : 1;
    const hex =
      "#" +
      [r, g, b]
        .map((v) => Math.round(v).toString(16).padStart(2, "0"))
        .join("");
    return { hex, opacity: Math.round(a * 100) };
  }

  /* ================================
     SHADOW STRING BUILDERS
     ================================ */

  /**
   * Builds a compact one-line summary of a layer for the collapsed header.
   * @param {object} layer
   * @return {string}
   */
  function layerSummary(layer) {
    const prefix = layer.inset ? "inset " : "";
    return `${prefix}${layer.x} ${layer.y} ${layer.blur} ${layer.spread} · ${layer.opacity}%`;
  }

  /**
   * Builds the box-shadow value for a single layer.
   * @param {object} layer
   * @return {string}
   */
  function layerToString(layer) {
    const parts = [];
    if (layer.inset) {
      parts.push("inset");
    }
    parts.push(`${layer.x}px`, `${layer.y}px`, `${layer.blur}px`);
    if (layer.spread !== 0) {
      parts.push(`${layer.spread}px`);
    }
    parts.push(toRgba(layer.color, layer.opacity));
    return parts.join(" ");
  }

  /**
   * Joins every layer into a single-line box-shadow value.
   * @param {Array<object>} layers
   * @return {string}
   */
  function buildShadowValue(layers) {
    if (!layers.length) {
      return "none";
    }
    return layers.map(layerToString).join(", ");
  }

  /**
   * Builds a Tailwind arbitrary-value shadow class from layers.
   * @param {Array<object>} layers
   * @return {string}
   */
  function buildTailwind(layers) {
    if (!layers.length) {
      return "shadow-none";
    }
    const parts = layers.map((layer) => {
      const seg = [];
      if (layer.inset) {
        seg.push("inset");
      }
      seg.push(`${layer.x}px`, `${layer.y}px`, `${layer.blur}px`);
      if (layer.spread !== 0) {
        seg.push(`${layer.spread}px`);
      }
      seg.push(toRgbaCompact(layer.color, layer.opacity));
      return seg.join("_");
    });
    return `shadow-[${parts.join(",")}]`;
  }

  /* ================================
     NUMBER HELPERS
     ================================ */

  /**
   * Clamps a number into an inclusive range.
   * @param {number} value
   * @param {number} min
   * @param {number} max
   * @return {number}
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Returns a random integer in an inclusive range.
   * @param {number} min
   * @param {number} max
   * @return {number}
   */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Returns true with the given probability.
   * @param {number} probability
   * @return {boolean}
   */
  function chance(probability) {
    return Math.random() < probability;
  }

  /**
   * Deep-clones a plain-data value via JSON.
   * @param {*} value
   * @return {*}
   */
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /* ================================
     STATE + PERSISTENCE
     ================================ */
  let state = defaultState();
  let customPresets = [];
  let restoring = false;
  const undoStack = [];
  let undoIndex = -1;

  /**
   * Normalizes a raw layer object against the layer defaults.
   * @param {object} layer
   * @return {object}
   */
  function normalizeLayer(layer) {
    return { ...defaultLayer(), ...layer };
  }

  /**
   * Merges a parsed object into a fresh default state.
   * @param {object} parsed
   * @return {object}
   */
  function hydrateState(parsed) {
    const base = defaultState();
    const merged = { ...base, ...parsed };
    if (!Array.isArray(merged.layers) || !merged.layers.length) {
      merged.layers = [defaultLayer()];
    }
    merged.layers = merged.layers.slice(0, MAX_LAYERS).map(normalizeLayer);
    merged.hoverLayers = Array.isArray(merged.hoverLayers)
      ? merged.hoverLayers.slice(0, MAX_LAYERS).map(normalizeLayer)
      : [];
    if (merged.editTarget !== "hover") {
      merged.editTarget = "rest";
    }
    return merged;
  }

  /**
   * Loads persisted builder state from localStorage.
   * @return {object}
   */
  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) {
        return defaultState();
      }
      return hydrateState(JSON.parse(raw));
    } catch (err) {
      return defaultState();
    }
  }

  /**
   * Persists the current builder state.
   */
  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (err) {
      // Storage may be unavailable (private mode); the tool still works.
    }
  }

  /**
   * Loads the user's saved custom presets.
   * @return {Array<object>}
   */
  function loadCustomPresets() {
    try {
      const raw = localStorage.getItem(PRESETS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed
        .filter((p) => p && Array.isArray(p.layers))
        .map((p) => ({
          name: String(p.name || "Preset").slice(0, 40),
          layers: p.layers.map(normalizeLayer),
        }));
    } catch (err) {
      return [];
    }
  }

  /**
   * Persists the user's custom presets.
   */
  function saveCustomPresets() {
    try {
      localStorage.setItem(PRESETS_KEY, JSON.stringify(customPresets));
    } catch (err) {
      // Non-fatal.
    }
  }

  /* ================================
     PERMALINK (URL HASH)
     ================================ */

  /**
   * Encodes the shadow-relevant state into a compact base64 payload.
   * @return {string}
   */
  function encodeState() {
    const payload = {
      l: state.layers,
      h: state.hoverEnabled ? state.hoverLayers : null,
      t: state.transition,
      sc: state.shapeColor,
      bc: state.backdropColor,
      r: state.radius,
      sz: state.size,
      sf: state.surface,
      fmt: state.format,
      sel: state.selector,
    };
    return btoa(encodeURIComponent(JSON.stringify(payload)));
  }

  /**
   * Writes the current state into the URL hash without adding history entries.
   */
  function updateHash() {
    try {
      window.history.replaceState(null, "", `#s=${encodeState()}`);
    } catch (err) {
      // Ignore environments that block replaceState.
    }
  }

  /**
   * Applies state encoded in the URL hash, if present and valid.
   * @return {boolean} True when state was applied from the hash.
   */
  function applyFromHash() {
    const match = window.location.hash.match(/s=([^&]+)/);
    if (!match) {
      return false;
    }
    try {
      const parsed = JSON.parse(decodeURIComponent(atob(match[1])));
      const next = defaultState();
      if (Array.isArray(parsed.l)) {
        next.layers = parsed.l.slice(0, MAX_LAYERS).map(normalizeLayer);
      }
      if (Array.isArray(parsed.h)) {
        next.hoverEnabled = true;
        next.hoverLayers = parsed.h.slice(0, MAX_LAYERS).map(normalizeLayer);
      }
      if (typeof parsed.t === "number") {
        next.transition = clamp(parsed.t, 0, 1000);
      }
      if (parsed.sc) {
        next.shapeColor = normalizeHex(parsed.sc);
      }
      if (parsed.bc) {
        next.backdropColor = normalizeHex(parsed.bc);
      }
      if (typeof parsed.r === "number") {
        next.radius = clamp(parsed.r, 0, 100);
      }
      if (typeof parsed.sz === "number") {
        next.size = clamp(parsed.sz, 80, 280);
      }
      if (["card", "button", "circle"].includes(parsed.sf)) {
        next.surface = parsed.sf;
      }
      if (["property", "rule", "variable", "scss", "tailwind"].includes(parsed.fmt)) {
        next.format = parsed.fmt;
      }
      if (parsed.sel) {
        next.selector = String(parsed.sel).slice(0, 40);
      }
      state = next;
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ================================
     UNDO / REDO HISTORY
     ================================ */

  /**
   * Pushes a snapshot of the current state onto the undo stack.
   */
  function pushHistory() {
    if (restoring) {
      return;
    }
    undoStack.splice(undoIndex + 1);
    undoStack.push(clone(state));
    if (undoStack.length > MAX_HISTORY) {
      undoStack.shift();
    }
    undoIndex = undoStack.length - 1;
    updateUndoRedo();
  }

  /**
   * Restores a snapshot from the undo stack and re-renders.
   * @param {number} index
   */
  function restoreHistory(index) {
    restoring = true;
    state = clone(undoStack[index]);
    undoIndex = index;
    render();
    updateUndoRedo();
    restoring = false;
  }

  /**
   * Steps back one entry in the undo history.
   */
  function undo() {
    if (undoIndex > 0) {
      restoreHistory(undoIndex - 1);
      announce("Undo.");
    }
  }

  /**
   * Steps forward one entry in the undo history.
   */
  function redo() {
    if (undoIndex < undoStack.length - 1) {
      restoreHistory(undoIndex + 1);
      announce("Redo.");
    }
  }

  /**
   * Enables or disables the undo/redo buttons to match history position.
   */
  function updateUndoRedo() {
    undoBtn.disabled = undoIndex <= 0;
    redoBtn.disabled = undoIndex >= undoStack.length - 1;
  }

  /* ================================
     DOM REFERENCES
     ================================ */
  const layerList = document.getElementById("layer-list");
  const layersLabel = document.getElementById("layers-label");
  const addLayerBtn = document.getElementById("add-layer-btn");
  const resetBtn = document.getElementById("builder-reset-btn");
  const undoBtn = document.getElementById("undo-btn");
  const redoBtn = document.getElementById("redo-btn");
  const savePresetBtn = document.getElementById("save-preset-btn");

  const importInput = document.getElementById("import-input");
  const importBtn = document.getElementById("import-btn");
  const importMsg = document.getElementById("import-msg");

  const hoverEnable = document.getElementById("hover-enable");
  const hoverControls = document.getElementById("hover-controls");
  const editRestBtn = document.getElementById("edit-rest");
  const editHoverBtn = document.getElementById("edit-hover");
  const transitionSlider = document.getElementById("transition-ms");
  const transitionVal = document.getElementById("transition-val");
  const editTargetHint = document.getElementById("edit-target-hint");

  const shape = document.getElementById("shadow-shape");
  const stage = document.getElementById("shadow-stage");
  const previewHint = document.getElementById("preview-hint");
  const outputCode = document.getElementById("output-code");
  const copyBtn = document.getElementById("copy-btn");
  const linkBtn = document.getElementById("link-btn");
  const pngBtn = document.getElementById("png-btn");
  const layerCountMeta = document.getElementById("layer-count-meta");

  const formatSelect = document.getElementById("output-format");
  const selectorWrap = document.getElementById("selector-wrap");
  const selectorInput = document.getElementById("selector-input");
  const selectorPrefix = selectorWrap.querySelector(".selector-group__prefix");

  const presetGrid = document.getElementById("preset-grid");
  const customPresetGrid = document.getElementById("custom-preset-grid");
  const customPresetSection = document.getElementById("custom-preset-section");
  const tabStatus = document.getElementById("tab-status");

  const surfaceButtons = Array.from(document.querySelectorAll("[data-surface]"));
  const previewShapeColor = document.getElementById("preview-shape-color");
  const previewBgColor = document.getElementById("preview-bg-color");
  const backdropSwatches = document.getElementById("backdrop-swatches");
  const previewRadius = document.getElementById("preview-radius");
  const previewRadiusVal = document.getElementById("preview-radius-val");
  const previewSize = document.getElementById("preview-size");
  const previewSizeVal = document.getElementById("preview-size-val");

  /* ================================
     ACTIVE LAYER SET
     ================================ */

  /**
   * Returns the layer array currently being edited (rest or hover).
   * @return {Array<object>}
   */
  function activeLayers() {
    return state.hoverEnabled && state.editTarget === "hover"
      ? state.hoverLayers
      : state.layers;
  }

  /* ================================
     SLIDER FIELD DEFINITIONS
     ================================ */
  const SLIDER_FIELDS = [
    { key: "x", label: "Offset X", min: -100, max: 100, step: 1, unit: "px" },
    { key: "y", label: "Offset Y", min: -100, max: 100, step: 1, unit: "px" },
    { key: "blur", label: "Blur", min: 0, max: 150, step: 1, unit: "px" },
    { key: "spread", label: "Spread", min: -50, max: 100, step: 1, unit: "px" },
    { key: "opacity", label: "Opacity", min: 0, max: 100, step: 1, unit: "%" },
  ];

  /* ================================
     EYEDROPPER
     ================================ */
  const eyeDropperSupported = typeof window.EyeDropper === "function";
  let pickerOpen = false;

  /**
   * Builds an EyeDropper trigger button that writes the picked color back.
   * Guards against re-entry and aborts a stuck picker when the window loses
   * focus (for example, moving to another monitor) so it cannot trap the app.
   * @param {Function} onPick Receives the picked #rrggbb hex.
   * @return {HTMLButtonElement|null} Null when unsupported.
   */
  function makeEyeDropper(onPick) {
    if (!eyeDropperSupported) {
      return null;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "eyedropper-btn";
    btn.innerHTML = "&#128167;";
    btn.setAttribute("aria-label", "Pick a color from the screen");
    btn.setAttribute("data-tooltip", "Pick a color from the screen");
    btn.addEventListener("click", async () => {
      if (pickerOpen) {
        return;
      }
      pickerOpen = true;
      btn.classList.add("eyedropper-btn--active");
      const controller = new AbortController();
      const abort = () => controller.abort();
      window.addEventListener("blur", abort, { once: true });
      try {
        const dropper = new window.EyeDropper();
        const result = await dropper.open({ signal: controller.signal });
        if (result && result.sRGBHex) {
          onPick(normalizeHex(result.sRGBHex));
        }
      } catch (err) {
        // Cancelled (Escape / abort) or an unsupported gesture; ignore.
      } finally {
        window.removeEventListener("blur", abort);
        pickerOpen = false;
        btn.classList.remove("eyedropper-btn--active");
      }
    });
    return btn;
  }

  /* ================================
     LAYER CARD RENDERING
     ================================ */

  /**
   * Renders one layer editor card.
   * @param {object} layer
   * @param {number} index
   * @return {HTMLElement}
   */
  function renderLayerCard(layer, index) {
    const layers = activeLayers();
    const card = document.createElement("div");
    card.className = "layer-card";
    card.dataset.index = String(index);

    const bodyId = `layer-body-${index}`;

    const header = document.createElement("div");
    header.className = "layer-card__header";

    const heading = document.createElement("div");
    heading.className = "layer-card__heading";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "layer-card__toggle";
    toggle.innerHTML = '<span class="layer-card__chevron">&#9662;</span>';
    toggle.setAttribute("aria-controls", bodyId);
    heading.appendChild(toggle);

    const title = document.createElement("span");
    title.className = "layer-card__label";
    title.textContent = `Layer ${index + 1}`;
    heading.appendChild(title);

    const summary = document.createElement("span");
    summary.className = "layer-card__summary";
    summary.textContent = layerSummary(layer);
    heading.appendChild(summary);

    header.appendChild(heading);

    const controls = document.createElement("div");
    controls.className = "layer-card__actions";

    controls.appendChild(
      makeIconButton("&#9861;", "Randomize layer", () => randomizeLayer(index), false)
    );
    controls.appendChild(
      makeIconButton("&#8593;", "Move layer up", () => moveLayer(index, -1), index === 0)
    );
    controls.appendChild(
      makeIconButton(
        "&#8595;",
        "Move layer down",
        () => moveLayer(index, 1),
        index === layers.length - 1
      )
    );
    controls.appendChild(
      makeIconButton("&#43;", "Duplicate layer", () => duplicateLayer(index), layers.length >= MAX_LAYERS)
    );
    controls.appendChild(
      makeIconButton("&times;", "Remove layer", () => removeLayer(index), layers.length <= 1)
    );

    header.appendChild(controls);
    card.appendChild(header);

    const body = document.createElement("div");
    body.className = "layer-card__body";
    body.id = bodyId;

    const applyCollapsed = (collapsed) => {
      card.classList.toggle("layer-card--collapsed", collapsed);
      body.hidden = collapsed;
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      const toggleLabel = collapsed ? "Expand layer" : "Collapse layer";
      toggle.setAttribute("aria-label", toggleLabel);
      toggle.setAttribute("data-tooltip", toggleLabel);
    };
    applyCollapsed(Boolean(layer.collapsed));
    toggle.addEventListener("click", () => {
      const collapsed = !activeLayers()[index].collapsed;
      activeLayers()[index].collapsed = collapsed;
      summary.textContent = layerSummary(activeLayers()[index]);
      applyCollapsed(collapsed);
      saveState();
    });

    // Inset toggle.
    const insetLabel = document.createElement("label");
    insetLabel.className = "toggle-label";
    const insetInput = document.createElement("input");
    insetInput.type = "checkbox";
    insetInput.className = "toggle-label__checkbox";
    insetInput.checked = layer.inset;
    insetInput.addEventListener("change", () => {
      activeLayers()[index].inset = insetInput.checked;
      commit();
      pushHistory();
    });
    const insetText = document.createElement("span");
    insetText.className = "toggle-label__text";
    insetText.textContent = "Inset (inner shadow)";
    insetLabel.appendChild(insetInput);
    insetLabel.appendChild(insetText);
    body.appendChild(insetLabel);

    SLIDER_FIELDS.forEach((field) => {
      body.appendChild(renderSliderField(field, layer, index));
    });

    body.appendChild(renderColorRow(layer, index));

    card.appendChild(body);
    return card;
  }

  /**
   * Builds a small icon button for the layer header actions.
   * @param {string} glyph
   * @param {string} label
   * @param {Function} onClick
   * @param {boolean} disabled
   * @return {HTMLButtonElement}
   */
  function makeIconButton(glyph, label, onClick, disabled) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "layer-card__btn";
    btn.innerHTML = glyph;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("data-tooltip", label);
    btn.disabled = Boolean(disabled);
    btn.addEventListener("click", onClick);
    return btn;
  }

  /**
   * Renders a labeled slider paired with a number input for one numeric field.
   * @param {{key:string,label:string,min:number,max:number,step:number,unit:string}} field
   * @param {object} layer
   * @param {number} index
   * @return {HTMLElement}
   */
  function renderSliderField(field, layer, index) {
    const group = document.createElement("div");
    group.className = "control-group";

    const head = document.createElement("div");
    head.className = "slider-row__head";

    const label = document.createElement("label");
    label.className = "control-group__label";
    const sliderId = `layer-${index}-${field.key}`;
    label.setAttribute("for", sliderId);
    label.textContent = field.label;
    head.appendChild(label);

    const number = document.createElement("input");
    number.type = "number";
    number.className = "slider-row__number";
    number.min = String(field.min);
    number.max = String(field.max);
    number.step = String(field.step);
    number.value = String(layer[field.key]);
    number.setAttribute("aria-label", `${field.label} value in ${field.unit}`);
    head.appendChild(number);

    group.appendChild(head);

    const slider = document.createElement("input");
    slider.type = "range";
    slider.className = "slider";
    slider.id = sliderId;
    slider.min = String(field.min);
    slider.max = String(field.max);
    slider.step = String(field.step);
    slider.value = String(layer[field.key]);

    slider.addEventListener("input", () => {
      const value = clamp(Number(slider.value), field.min, field.max);
      activeLayers()[index][field.key] = value;
      number.value = String(value);
      commit();
    });
    slider.addEventListener("change", pushHistory);

    number.addEventListener("input", () => {
      const raw = Number(number.value);
      if (Number.isNaN(raw)) {
        return;
      }
      const value = clamp(raw, field.min, field.max);
      activeLayers()[index][field.key] = value;
      slider.value = String(value);
      commit();
    });
    number.addEventListener("change", pushHistory);

    group.appendChild(slider);
    return group;
  }

  /**
   * Renders the color picker, hex input, and optional eyedropper for a layer.
   * @param {object} layer
   * @param {number} index
   * @return {HTMLElement}
   */
  function renderColorRow(layer, index) {
    const group = document.createElement("div");
    group.className = "control-group";

    const label = document.createElement("span");
    label.className = "control-group__label";
    label.textContent = "Color";
    group.appendChild(label);

    const row = document.createElement("div");
    row.className = "color-row";

    const swatch = document.createElement("input");
    swatch.type = "color";
    swatch.className = "color-swatch";
    swatch.value = normalizeHex(layer.color);
    swatch.setAttribute("aria-label", `Layer ${index + 1} color`);

    const hex = document.createElement("input");
    hex.type = "text";
    hex.className = "form-group__input color-row__hex";
    hex.value = normalizeHex(layer.color);
    hex.autocomplete = "off";
    hex.spellcheck = false;
    hex.maxLength = 7;
    hex.setAttribute("aria-label", `Layer ${index + 1} hex color`);

    const setColor = (value, syncSwatch, syncHex) => {
      activeLayers()[index].color = value;
      if (syncSwatch) {
        swatch.value = value;
      }
      if (syncHex) {
        hex.value = value;
      }
      commit();
    };

    swatch.addEventListener("input", () => setColor(swatch.value, false, true));
    swatch.addEventListener("change", pushHistory);
    hex.addEventListener("input", () => setColor(normalizeHex(hex.value), true, false));
    hex.addEventListener("change", pushHistory);

    row.appendChild(swatch);
    row.appendChild(hex);

    const dropper = makeEyeDropper((picked) => {
      setColor(picked, true, true);
      pushHistory();
    });
    if (dropper) {
      row.appendChild(dropper);
    }

    group.appendChild(row);
    return group;
  }

  /* ================================
     RANDOMIZE (SINGLE LAYER)
     ================================ */

  /**
   * Returns a random shadow color: usually a dark neutral, sometimes a hue.
   * @return {string}
   */
  function randomShadowColor() {
    if (chance(0.3)) {
      return hslToHex(randInt(0, 359), randInt(55, 85), randInt(45, 60));
    }
    const neutrals = ["#0b1120", "#111827", "#1f2937", "#000000"];
    return neutrals[randInt(0, neutrals.length - 1)];
  }

  /**
   * Converts an HSL color to a #rrggbb hex string.
   * @param {number} h
   * @param {number} s
   * @param {number} l
   * @return {string}
   */
  function hslToHex(h, s, l) {
    const sat = s / 100;
    const light = l / 100;
    const a = sat * Math.min(light, 1 - light);
    const channel = (n) => {
      const k = (n + h / 30) % 12;
      const value = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(255 * value)
        .toString(16)
        .padStart(2, "0");
    };
    return `#${channel(0)}${channel(8)}${channel(4)}`;
  }

  /**
   * Randomizes a single layer in place with plausible values.
   * @param {number} index
   */
  function randomizeLayer(index) {
    const layer = activeLayers()[index];
    const y = clamp(randInt(2, 40), -100, 100);
    layer.x = chance(0.4) ? randInt(-20, 20) : 0;
    layer.y = y;
    layer.blur = clamp(Math.round(y * (1 + Math.random() * 1.4)) + randInt(0, 6), 0, 150);
    layer.spread = chance(0.4) ? randInt(-10, 8) : 0;
    layer.color = randomShadowColor();
    layer.opacity = randInt(8, 30);
    renderLayers();
    commit();
    pushHistory();
    announce(`Layer ${index + 1} randomized.`);
  }

  /* ================================
     LAYER OPERATIONS
     ================================ */

  /**
   * Adds a new layer to the active stack.
   */
  function addLayer() {
    const layers = activeLayers();
    if (layers.length >= MAX_LAYERS) {
      return;
    }
    layers.push(defaultLayer());
    renderLayers();
    commit();
    pushHistory();
  }

  /**
   * Removes the layer at the given index.
   * @param {number} index
   */
  function removeLayer(index) {
    const layers = activeLayers();
    if (layers.length <= 1) {
      return;
    }
    layers.splice(index, 1);
    renderLayers();
    commit();
    pushHistory();
  }

  /**
   * Duplicates the layer at the given index directly below it.
   * @param {number} index
   */
  function duplicateLayer(index) {
    const layers = activeLayers();
    if (layers.length >= MAX_LAYERS) {
      return;
    }
    layers.splice(index + 1, 0, { ...layers[index] });
    renderLayers();
    commit();
    pushHistory();
  }

  /**
   * Moves a layer up or down in the active stack.
   * @param {number} index
   * @param {number} direction
   */
  function moveLayer(index, direction) {
    const layers = activeLayers();
    const target = index + direction;
    if (target < 0 || target >= layers.length) {
      return;
    }
    const [moved] = layers.splice(index, 1);
    layers.splice(target, 0, moved);
    renderLayers();
    commit();
    pushHistory();
  }

  /**
   * Rebuilds the active layer list in the DOM.
   */
  function renderLayers() {
    const layers = activeLayers();
    layerList.innerHTML = "";
    const fragment = document.createDocumentFragment();
    layers.forEach((layer, index) => {
      fragment.appendChild(renderLayerCard(layer, index));
    });
    layerList.appendChild(fragment);
    addLayerBtn.disabled = layers.length >= MAX_LAYERS;
    layersLabel.textContent =
      state.hoverEnabled && state.editTarget === "hover"
        ? "Hover Layers"
        : "Shadow Layers";
  }

  /* ================================
     IMPORT FROM CSS
     ================================ */

  /**
   * Splits a value on top-level commas, ignoring commas inside parentheses.
   * @param {string} value
   * @return {Array<string>}
   */
  function splitTopLevel(value) {
    const out = [];
    let depth = 0;
    let current = "";
    for (const ch of value) {
      if (ch === "(") {
        depth += 1;
      } else if (ch === ")") {
        depth -= 1;
      }
      if (ch === "," && depth === 0) {
        out.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
    if (current.trim()) {
      out.push(current);
    }
    return out;
  }

  /**
   * Converts a length token to a rounded pixel number.
   * @param {string} token
   * @return {number}
   */
  function tokenToPx(token) {
    const match = token.match(/(-?\d*\.?\d+)(px|rem|em|%)?/i);
    if (!match) {
      return 0;
    }
    const num = parseFloat(match[1]);
    const unit = (match[2] || "px").toLowerCase();
    if (unit === "rem" || unit === "em") {
      return Math.round(num * 16);
    }
    return Math.round(num);
  }

  /**
   * Parses a single shadow substring into a layer object.
   * @param {string} raw
   * @return {object|null}
   */
  function parseOneShadow(raw) {
    let str = raw.trim();
    if (!str) {
      return null;
    }
    let inset = false;
    if (/(^|\s)inset(\s|$)/i.test(str)) {
      inset = true;
      str = str.replace(/inset/i, " ").trim();
    }

    let colorStr = null;
    const fnMatch = str.match(/(rgba?|hsla?)\([^)]*\)/i);
    if (fnMatch) {
      colorStr = fnMatch[0];
      str = str.replace(fnMatch[0], " ");
    } else {
      const hexMatch = str.match(/#[0-9a-fA-F]{3,8}\b/);
      if (hexMatch) {
        colorStr = hexMatch[0];
        str = str.replace(hexMatch[0], " ");
      } else {
        const tokens = str.trim().split(/\s+/);
        const nameIdx = tokens.findIndex((t) => /^[a-zA-Z]+$/.test(t));
        if (nameIdx >= 0) {
          colorStr = tokens[nameIdx];
          tokens.splice(nameIdx, 1);
          str = tokens.join(" ");
        }
      }
    }

    const lengths = str.trim().match(/-?\d*\.?\d+(px|rem|em|%)?/gi) || [];
    if (lengths.length < 2) {
      return null;
    }
    const nums = lengths.map(tokenToPx);
    const { hex, opacity } = resolveColor(colorStr);
    return {
      inset,
      x: clamp(nums[0], -100, 100),
      y: clamp(nums[1], -100, 100),
      blur: clamp(nums[2] || 0, 0, 150),
      spread: clamp(nums[3] || 0, -50, 100),
      color: hex,
      opacity: clamp(opacity, 0, 100),
      collapsed: false,
    };
  }

  /**
   * Parses a full box-shadow declaration or value into layers.
   * @param {string} input
   * @return {Array<object>|null}
   */
  function parseBoxShadow(input) {
    let value = String(input || "").trim();
    value = value.replace(/^box-shadow\s*:/i, "").replace(/;+\s*$/, "").trim();
    if (!value || value.toLowerCase() === "none") {
      return null;
    }
    const layers = splitTopLevel(value).map(parseOneShadow).filter(Boolean);
    return layers.length ? layers : null;
  }

  /**
   * Imports pasted CSS into the active layer set.
   */
  function importFromCss() {
    const parsed = parseBoxShadow(importInput.value);
    if (!parsed) {
      importMsg.textContent = "Could not parse a box-shadow value.";
      importMsg.classList.add("import-panel__msg--error");
      return;
    }
    const capped = parsed.slice(0, MAX_LAYERS);
    if (state.hoverEnabled && state.editTarget === "hover") {
      state.hoverLayers = capped;
    } else {
      state.layers = capped;
    }
    importMsg.classList.remove("import-panel__msg--error");
    const note = parsed.length > MAX_LAYERS ? ` (capped at ${MAX_LAYERS})` : "";
    importMsg.textContent = `Imported ${capped.length} layer${capped.length === 1 ? "" : "s"}${note}.`;
    renderLayers();
    commit();
    pushHistory();
    announce(importMsg.textContent);
  }

  /* ================================
     CUSTOM PRESETS
     ================================ */

  /**
   * Saves the current rest shadow as a named custom preset.
   */
  function savePreset() {
    const name = window.prompt("Name this preset:", "My shadow");
    if (name === null) {
      return;
    }
    const preset = {
      name: (name.trim() || "Preset").slice(0, 40),
      layers: clone(state.layers),
    };
    customPresets.push(preset);
    saveCustomPresets();
    renderCustomPresets();
    announce(`Saved preset "${preset.name}".`);
  }

  /**
   * Deletes a custom preset by index.
   * @param {number} index
   */
  function deletePreset(index) {
    customPresets.splice(index, 1);
    saveCustomPresets();
    renderCustomPresets();
    announce("Preset deleted.");
  }

  /* ================================
     PRESET RENDERING
     ================================ */

  /**
   * Builds a preset preview card.
   * @param {{name:string, description?:string, layers:Array<object>}} preset
   * @param {Function} onLoad
   * @param {Function|null} onDelete
   * @return {HTMLElement}
   */
  function buildPresetCard(preset, onLoad, onDelete) {
    const card = document.createElement("article");
    card.className = "preset-card";
    card.setAttribute("role", "listitem");

    const stageEl = document.createElement("div");
    stageEl.className = "preset-card__stage";
    const chip = document.createElement("div");
    chip.className = "preset-card__chip";
    chip.style.boxShadow = buildShadowValue(preset.layers);
    stageEl.appendChild(chip);
    card.appendChild(stageEl);

    const name = document.createElement("h3");
    name.className = "preset-card__name";
    name.textContent = preset.name;
    card.appendChild(name);

    if (preset.description) {
      const desc = document.createElement("p");
      desc.className = "preset-card__desc";
      desc.textContent = preset.description;
      card.appendChild(desc);
    }

    const actions = document.createElement("div");
    actions.className = "preset-card__actions";

    const loadBtn = document.createElement("button");
    loadBtn.type = "button";
    loadBtn.className = "add-item-btn preset-card__load";
    loadBtn.textContent = "Load in builder";
    loadBtn.setAttribute("aria-label", `Load the ${preset.name} preset in the builder`);
    loadBtn.addEventListener("click", onLoad);
    actions.appendChild(loadBtn);

    if (onDelete) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "reset-btn preset-card__delete";
      delBtn.textContent = "Delete";
      delBtn.setAttribute("aria-label", `Delete the ${preset.name} preset`);
      delBtn.addEventListener("click", onDelete);
      actions.appendChild(delBtn);
    }

    card.appendChild(actions);
    return card;
  }

  /**
   * Renders the built-in preset gallery.
   */
  function renderPresets() {
    const fragment = document.createDocumentFragment();
    PRESETS.forEach((preset) => {
      fragment.appendChild(
        buildPresetCard(preset, () => loadPreset(preset.layers, preset.name), null)
      );
    });
    presetGrid.appendChild(fragment);
  }

  /**
   * Renders the user's custom preset gallery.
   */
  function renderCustomPresets() {
    customPresetGrid.innerHTML = "";
    customPresetSection.hidden = customPresets.length === 0;
    const fragment = document.createDocumentFragment();
    customPresets.forEach((preset, index) => {
      fragment.appendChild(
        buildPresetCard(
          preset,
          () => loadPreset(preset.layers, preset.name),
          () => deletePreset(index)
        )
      );
    });
    customPresetGrid.appendChild(fragment);
  }

  /**
   * Loads a preset's layers into the active stack and switches to the builder.
   * @param {Array<object>} layers
   * @param {string} name
   */
  function loadPreset(layers, name) {
    const cloned = layers.slice(0, MAX_LAYERS).map(normalizeLayer);
    if (state.hoverEnabled && state.editTarget === "hover") {
      state.hoverLayers = cloned;
    } else {
      state.layers = cloned;
    }
    renderLayers();
    commit();
    pushHistory();
    switchTab("tab-builder");
    announce(`${name} preset loaded into the builder.`);
  }

  /* ================================
     HOVER STATE CONTROLS
     ================================ */

  /**
   * Enables or disables the hover state and seeds hover layers on first use.
   */
  function toggleHover() {
    state.hoverEnabled = hoverEnable.checked;
    if (state.hoverEnabled && !state.hoverLayers.length) {
      state.hoverLayers = clone(state.layers);
    }
    if (!state.hoverEnabled) {
      state.editTarget = "rest";
    }
    render();
    pushHistory();
  }

  /**
   * Switches which shadow state (rest or hover) the editor targets.
   * @param {string} target
   */
  function setEditTarget(target) {
    if (!state.hoverEnabled) {
      return;
    }
    state.editTarget = target;
    render();
  }

  /* ================================
     PREVIEW SURFACE
     ================================ */

  /**
   * Applies surface geometry, colors, and shadow to the preview element.
   */
  function applySurface() {
    const surface = state.surface;
    shape.classList.remove(
      "shadow-shape--card",
      "shadow-shape--button",
      "shadow-shape--circle"
    );
    shape.classList.add(`shadow-shape--${surface}`);
    shape.textContent = surface === "button" ? "Button" : "";
    shape.style.backgroundColor = state.shapeColor;

    if (surface === "circle") {
      shape.style.width = `${state.size}px`;
      shape.style.height = `${state.size}px`;
      shape.style.borderRadius = "50%";
      shape.style.color = "";
    } else if (surface === "button") {
      shape.style.width = "auto";
      shape.style.height = "auto";
      shape.style.borderRadius = `${Math.min(state.radius, 40)}px`;
      shape.style.color = readableText(state.shapeColor);
    } else {
      shape.style.width = `${state.size}px`;
      shape.style.height = `${state.size}px`;
      shape.style.borderRadius = `${state.radius}px`;
      shape.style.color = "";
    }

    previewRadius.disabled = surface === "circle";
    previewSize.disabled = surface === "button";
  }

  /* ================================
     RENDER + COMMIT
     ================================ */

  /**
   * Returns the shadow value that should currently show on the preview.
   * @return {string}
   */
  function computePreviewValue() {
    if (state.hoverEnabled && state.editTarget === "hover") {
      return buildShadowValue(state.hoverLayers);
    }
    return buildShadowValue(state.layers);
  }

  /**
   * Applies the current state to the preview and refreshes derived UI.
   */
  function commit() {
    applySurface();
    shape.style.boxShadow = computePreviewValue();
    stage.style.backgroundColor = state.backdropColor;

    const count = activeLayers().length;
    layerCountMeta.textContent = `${count} layer${count === 1 ? "" : "s"}`;

    updatePreviewHint();
    renderOutput();
    saveState();
    updateHash();
  }

  /**
   * Updates the preview hint text based on the hover editing state.
   */
  function updatePreviewHint() {
    if (!state.hoverEnabled) {
      previewHint.hidden = true;
      previewHint.textContent = "";
      return;
    }
    previewHint.hidden = false;
    previewHint.textContent =
      state.editTarget === "hover"
        ? "Editing the hover state."
        : "Hover the preview to see the hover state.";
  }

  /**
   * Joins layers with per-layer line breaks at the given indent.
   * @param {Array<object>} layers
   * @param {string} indent
   * @return {string}
   */
  function multiline(layers, indent) {
    const strings = layers.length ? layers.map(layerToString) : ["none"];
    return strings.join(`,\n${indent}`);
  }

  /**
   * Writes the CSS output in the active format (or hover rule when enabled).
   */
  function renderOutput() {
    if (state.hoverEnabled) {
      const sel = sanitizeSelector(state.selector);
      const rest = multiline(state.layers, "              ");
      const hover = multiline(state.hoverLayers, "              ");
      const dur = state.transition;
      outputCode.textContent =
        `.${sel} {\n  box-shadow: ${rest};\n` +
        `  transition: box-shadow ${dur}ms ease;\n}\n\n` +
        `.${sel}:hover {\n  box-shadow: ${hover};\n}\n\n` +
        `@media (prefers-reduced-motion: reduce) {\n  .${sel} {\n    transition: none;\n  }\n}`;
      return;
    }

    const layers = state.layers;
    const sel = sanitizeSelector(state.selector);
    const single = buildShadowValue(layers);

    switch (state.format) {
      case "rule":
        outputCode.textContent = `.${sel} {\n  box-shadow: ${multiline(layers, "              ")};\n}`;
        break;
      case "variable":
        outputCode.textContent = `--shadow-${sel}: ${single};`;
        break;
      case "scss":
        outputCode.textContent = `$shadow-${sel}: ${single};`;
        break;
      case "tailwind":
        outputCode.textContent = buildTailwind(layers);
        break;
      case "property":
      default:
        outputCode.textContent = `box-shadow: ${multiline(layers, "            ")};`;
        break;
    }
  }

  /**
   * Cleans a user-supplied name down to a valid CSS identifier.
   * @param {string} value
   * @return {string}
   */
  function sanitizeSelector(value) {
    const cleaned = String(value || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/^-+/, "");
    return cleaned || "card";
  }

  /* ================================
     CONTROL SYNC (FULL RENDER)
     ================================ */

  /**
   * Re-renders every control and the preview from the current state.
   */
  function render() {
    renderLayers();
    syncHoverControls();
    syncSurfaceControl();
    syncPreviewInputs();
    syncOutputControls();
    renderCustomPresets();
    commit();
  }

  /**
   * Syncs the hover checkbox, edit-target segments, and transition slider.
   */
  function syncHoverControls() {
    hoverEnable.checked = state.hoverEnabled;
    hoverControls.hidden = !state.hoverEnabled;
    editRestBtn.classList.toggle("seg-control__btn--active", state.editTarget === "rest");
    editHoverBtn.classList.toggle("seg-control__btn--active", state.editTarget === "hover");
    editRestBtn.setAttribute("aria-pressed", state.editTarget === "rest" ? "true" : "false");
    editHoverBtn.setAttribute("aria-pressed", state.editTarget === "hover" ? "true" : "false");
    transitionSlider.value = String(state.transition);
    transitionVal.textContent = `${state.transition}ms`;
    editTargetHint.textContent =
      state.editTarget === "hover"
        ? "You are editing the hover shadow."
        : "You are editing the resting shadow.";
  }

  /**
   * Syncs the surface segmented control.
   */
  function syncSurfaceControl() {
    surfaceButtons.forEach((btn) => {
      const isActive = btn.dataset.surface === state.surface;
      btn.classList.toggle("seg-control__btn--active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  /**
   * Syncs the preview color and size inputs.
   */
  function syncPreviewInputs() {
    previewShapeColor.value = state.shapeColor;
    previewBgColor.value = state.backdropColor;
    previewRadius.value = String(state.radius);
    previewSize.value = String(state.size);
    previewRadiusVal.textContent = `${state.radius}px`;
    previewSizeVal.textContent = `${state.size}px`;
  }

  /**
   * Syncs the output format select, selector input, and their visibility.
   */
  function syncOutputControls() {
    formatSelect.value = state.format;
    formatSelect.disabled = state.hoverEnabled;
    selectorInput.value = state.selector;

    const needsSelector =
      state.hoverEnabled || ["rule", "variable", "scss"].includes(state.format);
    selectorWrap.hidden = !needsSelector;

    if (state.hoverEnabled || state.format === "rule") {
      selectorPrefix.textContent = ".";
    } else if (state.format === "variable") {
      selectorPrefix.textContent = "--shadow-";
    } else if (state.format === "scss") {
      selectorPrefix.textContent = "$shadow-";
    }
  }

  /* ================================
     COPY / SHARE / PNG
     ================================ */

  /**
   * Copies text to the clipboard with a fallback for older browsers.
   * @param {string} text
   * @return {Promise<boolean>}
   */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (copyErr) {
        ok = false;
      }
      document.body.removeChild(temp);
      return ok;
    }
  }

  /**
   * Flashes a "copied" state on a button.
   * @param {HTMLButtonElement} btn
   * @param {string} label
   */
  function flashCopied(btn, label) {
    const original = btn.dataset.originalLabel || btn.textContent;
    btn.dataset.originalLabel = original;
    btn.textContent = label;
    btn.classList.add("copy-btn--copied");
    window.setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove("copy-btn--copied");
    }, 1400);
  }

  /**
   * Copies the current CSS output.
   */
  async function copyOutput() {
    const ok = await copyText(outputCode.textContent);
    if (ok) {
      flashCopied(copyBtn, "Copied");
    }
  }

  /**
   * Copies a shareable permalink to the current shadow.
   */
  async function copyLink() {
    updateHash();
    const ok = await copyText(window.location.href);
    if (ok) {
      flashCopied(linkBtn, "Copied");
      announce("Shareable link copied.");
    }
  }

  /**
   * Builds the inner shape HTML for PNG export, matching the active surface.
   * @return {string}
   */
  function buildShapeHtml() {
    const shadow = computePreviewValue();
    const bg = state.shapeColor;
    if (state.surface === "circle") {
      return `<div style="width:${state.size}px;height:${state.size}px;background:${bg};border-radius:50%;box-shadow:${shadow};"></div>`;
    }
    if (state.surface === "button") {
      const rad = Math.min(state.radius, 40);
      const tc = readableText(bg);
      return `<div style="padding:14px 28px;font:600 16px system-ui,sans-serif;color:${tc};background:${bg};border-radius:${rad}px;box-shadow:${shadow};">Button</div>`;
    }
    return `<div style="width:${state.size}px;height:${state.size}px;background:${bg};border-radius:${state.radius}px;box-shadow:${shadow};"></div>`;
  }

  /**
   * Renders the preview to a PNG and triggers a download.
   */
  function exportPng() {
    const w = stage.offsetWidth;
    const h = stage.offsetHeight;
    const inner = buildShapeHtml();
    const html =
      `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;` +
      `display:flex;align-items:center;justify-content:center;` +
      `background:${state.backdropColor};box-sizing:border-box;">${inner}</div>`;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
      `<foreignObject x="0" y="0" width="${w}" height="${h}">${html}</foreignObject></svg>`;
    const scale = 2;
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext("2d");
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) {
            announce("PNG export failed in this browser.");
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "box-shadow.png";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          announce("PNG downloaded.");
        });
      } catch (err) {
        announce("PNG export failed in this browser.");
      }
    };
    img.onerror = () => announce("PNG export failed in this browser.");
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ================================
     TABS
     ================================ */

  /**
   * Wires up the tablist with click and arrow-key navigation.
   */
  function bindTabs() {
    const tabs = Array.from(document.querySelectorAll(".tab-btn"));
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => switchTab(tab.id));
      tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowRight") {
          next = tabs[(i + 1) % tabs.length];
        } else if (event.key === "ArrowLeft") {
          next = tabs[(i - 1 + tabs.length) % tabs.length];
        } else if (event.key === "Home") {
          next = tabs[0];
        } else if (event.key === "End") {
          next = tabs[tabs.length - 1];
        }
        if (next) {
          event.preventDefault();
          switchTab(next.id);
          next.focus();
        }
      });
    });
  }

  /**
   * Activates the tab with the given id and reveals its panel.
   * @param {string} tabId
   */
  function switchTab(tabId) {
    const tabs = document.querySelectorAll(".tab-btn");
    tabs.forEach((tab) => {
      const isActive = tab.id === tabId;
      tab.classList.toggle("tab-btn--active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      tab.tabIndex = isActive ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !isActive;
      }
    });
  }

  /**
   * Announces a message to assistive tech via the live region.
   * @param {string} message
   */
  function announce(message) {
    if (tabStatus) {
      tabStatus.textContent = message;
    }
  }

  /* ================================
     THEME TOGGLE
     ================================ */

  /**
   * Wires up the light/dark theme toggle and syncs its ARIA state.
   */
  function bindThemeToggle() {
    const toggle = document.getElementById("theme-toggle");
    if (!toggle) {
      return;
    }
    syncThemeToggle(toggle);
    toggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (err) {
        // Ignore storage failures.
      }
      syncThemeToggle(toggle);
    });
  }

  /**
   * Updates the theme toggle's ARIA label and pressed state.
   * @param {HTMLElement} toggle
   */
  function syncThemeToggle(toggle) {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    toggle.setAttribute("aria-pressed", isDark ? "true" : "false");
    toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  /* ================================
     RESET
     ================================ */

  /**
   * Resets builder state to defaults (custom presets are preserved).
   */
  function resetAll() {
    state = defaultState();
    render();
    pushHistory();
    announce("Builder reset to defaults.");
  }

  /* ================================
     FOOTER YEAR
     ================================ */

  /**
   * Stamps the current year into the footer.
   */
  function setFooterYear() {
    const el = document.getElementById("footer-year");
    if (el) {
      el.textContent = String(new Date().getFullYear());
    }
  }

  /* ================================
     PREVIEW HOVER (SHOW HOVER STATE)
     ================================ */

  /**
   * Binds preview pointer events so the hover shadow shows on hover of the
   * shape while the rest state is being edited.
   */
  function bindPreviewHover() {
    const showHover = () => {
      if (state.hoverEnabled && state.editTarget === "rest") {
        shape.style.boxShadow = buildShadowValue(state.hoverLayers);
      }
    };
    const showRest = () => {
      shape.style.boxShadow = computePreviewValue();
    };
    shape.addEventListener("mouseenter", showHover);
    shape.addEventListener("mouseleave", showRest);
    shape.addEventListener("focus", showHover);
    shape.addEventListener("blur", showRest);
  }

  /* ================================
     GLOBAL BINDINGS
     ================================ */

  /**
   * Binds all one-time control listeners.
   */
  function bindControls() {
    addLayerBtn.addEventListener("click", addLayer);
    resetBtn.addEventListener("click", resetAll);
    undoBtn.addEventListener("click", undo);
    redoBtn.addEventListener("click", redo);
    savePresetBtn.addEventListener("click", savePreset);
    copyBtn.addEventListener("click", copyOutput);
    linkBtn.addEventListener("click", copyLink);
    pngBtn.addEventListener("click", exportPng);
    importBtn.addEventListener("click", importFromCss);

    hoverEnable.addEventListener("change", toggleHover);
    editRestBtn.addEventListener("click", () => setEditTarget("rest"));
    editHoverBtn.addEventListener("click", () => setEditTarget("hover"));

    transitionSlider.addEventListener("input", () => {
      state.transition = clamp(Number(transitionSlider.value), 0, 1000);
      transitionVal.textContent = `${state.transition}ms`;
      commit();
    });
    transitionSlider.addEventListener("change", pushHistory);

    surfaceButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.surface = btn.dataset.surface;
        syncSurfaceControl();
        commit();
        pushHistory();
      });
    });

    previewShapeColor.addEventListener("input", () => {
      state.shapeColor = previewShapeColor.value;
      commit();
    });
    previewShapeColor.addEventListener("change", pushHistory);

    previewBgColor.addEventListener("input", () => {
      state.backdropColor = previewBgColor.value;
      commit();
    });
    previewBgColor.addEventListener("change", pushHistory);

    previewRadius.addEventListener("input", () => {
      state.radius = clamp(Number(previewRadius.value), 0, 100);
      previewRadiusVal.textContent = `${state.radius}px`;
      commit();
    });
    previewRadius.addEventListener("change", pushHistory);

    previewSize.addEventListener("input", () => {
      state.size = clamp(Number(previewSize.value), 80, 280);
      previewSizeVal.textContent = `${state.size}px`;
      commit();
    });
    previewSize.addEventListener("change", pushHistory);

    formatSelect.addEventListener("change", () => {
      state.format = formatSelect.value;
      syncOutputControls();
      commit();
    });

    selectorInput.addEventListener("input", () => {
      state.selector = selectorInput.value;
      commit();
    });

    document.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      const isMod = event.ctrlKey || event.metaKey;
      if (!isMod) {
        return;
      }
      const target = event.target;
      const typing =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (typing) {
        return;
      }
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    });
  }

  /**
   * Lets Escape dismiss any visible tooltip (WCAG 1.4.13). Tooltips are
   * suppressed until the next click or non-Escape keypress, and Escape also
   * blurs a focused tooltip trigger so a focus tooltip clears immediately.
   */
  function bindTooltipDismiss() {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        document.body.classList.add("tooltips-hidden");
        const el = document.activeElement;
        if (el && typeof el.blur === "function" && el.hasAttribute("data-tooltip")) {
          el.blur();
        }
      } else {
        document.body.classList.remove("tooltips-hidden");
      }
    });
    document.addEventListener("pointerdown", () => {
      document.body.classList.remove("tooltips-hidden");
    });
  }

  /**
   * Builds the quick backdrop swatch buttons.
   */
  function renderBackdropSwatches() {
    const fragment = document.createDocumentFragment();
    BACKDROP_SWATCHES.forEach((color) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.style.backgroundColor = color;
      btn.setAttribute("aria-label", `Set backdrop to ${color}`);
      btn.setAttribute("data-tooltip", color);
      btn.addEventListener("click", () => {
        state.backdropColor = color;
        previewBgColor.value = color;
        commit();
        pushHistory();
      });
      fragment.appendChild(btn);
    });
    backdropSwatches.appendChild(fragment);
  }

  /* ================================
     INIT
     ================================ */

  /**
   * Boots the application once the DOM is ready.
   */
  function initializeApp() {
    if (!layerList || !shape || !outputCode) {
      return;
    }

    customPresets = loadCustomPresets();

    if (!applyFromHash()) {
      state = loadState();
    }

    renderPresets();
    renderBackdropSwatches();
    bindControls();
    bindTabs();
    bindThemeToggle();
    bindPreviewHover();
    bindTooltipDismiss();
    setFooterYear();

    render();
    pushHistory();
  }

  if (document.readyState === "complete") {
    initializeApp();
  } else {
    window.addEventListener("load", initializeApp, { once: true });
  }
})();
