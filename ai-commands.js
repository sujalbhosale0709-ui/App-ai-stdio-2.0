// =========================================================================
// COMPLETE INTELLIGENT & CONTEXT-AWARE AI COMMAND ENGINE FOR PAGEMAKER 7.0
// (Separate file — app.js & style.css untouched)
// =========================================================================

(function () {
  let lastTouchedItemId = null;
  const cmdHistory = [];
  let historyIndex = -1;

  function showAiToast(msg, isError = false) {
    const badge = document.getElementById("pmAiStatusText");
    if (!badge) return;
    badge.textContent = msg;
    badge.style.color = isError ? "#b91c1c" : "#15803d";
    clearTimeout(badge._t);
    badge._t = setTimeout(() => {
      badge.textContent = "Ready";
      badge.style.color = "#1e3a8a";
    }, 3200);
  }

  // निवडलेला किंवा शेवटचा वापरलेला ऑब्जेक्ट मिळवणे (Context Memory)
  function getTargetItems() {
    if (typeof window.getActiveItems !== "function") return [];
    const items = window.getActiveItems();
    if (!items.length) return [];

    if (Array.isArray(window.selectedIds) && window.selectedIds.length > 0) {
      const selected = items.filter((it) => window.selectedIds.includes(it.id));
      if (selected.length > 0) {
        lastTouchedItemId = selected[selected.length - 1].id;
        return selected;
      }
    }

    if (lastTouchedItemId) {
      const lastObj = items.find((it) => it.id === lastTouchedItemId);
      if (lastObj) {
        window.selectedIds = [lastObj.id];
        return [lastObj];
      }
    }

    const fallback = items[items.length - 1];
    if (fallback) {
      lastTouchedItemId = fallback.id;
      window.selectedIds = [fallback.id];
      return [fallback];
    }
    return [];
  }

  function resolveAnyFontByName(queryLower) {
    if (/श्री\s*लिपी\s*0714|shreelipi\s*0714|30714/i.test(queryLower)) {
      return "'Font30714', 'Tiro Devanagari Marathi', 'Mukta', 'Noto Sans Devanagari', serif";
    }
    if (/श्री\s*लिपी|shreelipi/i.test(queryLower)) {
      return "'Font30714', 'Tiro Devanagari Marathi', 'Mukta', 'Noto Sans Devanagari', serif";
    }
    if (/शिवाजी|shivaji/i.test(queryLower)) return "'Shivaji01'";
    if (/कृती|kruti/i.test(queryLower)) return "'Kruti Dev 016'";
    if (/किरण|kiran/i.test(queryLower)) return "'KF-Kiran Normal'";
    if (/मंगल|mangal/i.test(queryLower)) return "Mangal, Kokila, sans-serif";
    if (/मुक्ता|mukta/i.test(queryLower)) return "'Mukta', sans-serif";
    if (/अर्जुन|arjun/i.test(queryLower)) return "'ARJUN_TH'";
    if (/शारदा|sharada/i.test(queryLower)) return "'Marathi Sharada Normal'";
    if (/कनक|kanak/i.test(queryLower)) return "'Marathi-Kanak Normal'";
    if (/प्रिया|priya/i.test(queryLower)) return "'Priya'";
    if (/गणेश|ganesh/i.test(queryLower)) return "'DVW-TTGanesh Normal'";
    if (/योगेश|yogesh/i.test(queryLower)) return "'DVW-TTYogesh Normal'";

    const sel = document.getElementById("fontFamily");
    if (sel) {
      for (const opt of sel.options) {
        const label = (opt.textContent || "").toLowerCase().trim();
        if (label && queryLower.includes(label)) return opt.value;
      }
    }

    if (Array.isArray(window.SPECIAL_FONT_FILES_ORDERED)) {
      for (const fName of window.SPECIAL_FONT_FILES_ORDERED) {
        const clean = fName.replace(/\.(ttf|otf)$/i, "").toLowerCase();
        if (clean && queryLower.includes(clean)) {
          return `'${fName.replace(/\.(ttf|otf)$/i, "")}'`;
        }
      }
    }
    return null;
  }

  function escapeAiHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function escapeAiRegExp(str) {
    return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // १. वंशावळ थेट पानावर इन्सर्ट करणे (कोणताही पॉपअप बॉक्स न उघडता)
  function aiInsertFamilyTreeDirect(opts = {}) {
    if (typeof window.getActiveItems !== "function" || typeof window.renderPage !== "function") return false;
    window.pushUndo?.();
    const items = window.getActiveItems();
    const topBranches = Math.max(0, Math.min(10, opts.topBranches ?? 1));
    const botBranches = Math.max(1, Math.min(12, opts.botBranches ?? 2));
    const stubHeight = Math.max(3, Math.min(140, opts.stubHeight ?? 28));
    const strokeWidth = typeof window.clampLineThickness === "function"
      ? window.clampLineThickness(opts.strokeWidth ?? 2)
      : (opts.strokeWidth ?? 2);

    const defaultW = Math.max(220, Math.max(topBranches, botBranches) * 90);
    const startX = (window.state?.marginInside || 72) + 30;
    const startY = (window.state?.marginTop || 54) + 50 + ((items.length * 16) % 180);

    const obj = {
      id: Date.now() + Math.random(),
      type: "familyTree",
      topBranches,
      botBranches,
      stubHeight,
      strokeWidth,
      x: startX,
      y: startY,
      w: defaultW,
      h: stubHeight * 2 + 4,
      stroke: opts.color || window.state?.activeStroke || "#000000",
      z: items.length + 4,
      layer: window.state?.activeLayer || "Default"
    };

    items.push(obj);
    window.selectedIds = [obj.id];
    lastTouchedItemId = obj.id;
    window.switchActiveTool?.("pointer");
    window.renderPage();
    return true;
  }

  // २. थेट टेबल इन्सर्ट करणे
  function aiInsertTableDirect(rows = 3, cols = 3) {
    if (typeof window.getActiveItems !== "function" || typeof window.renderPage !== "function") return false;
    window.pushUndo?.();
    const items = window.getActiveItems();
    const obj = {
      id: Date.now() + Math.random(),
      type: "table",
      rows: Math.max(1, Math.min(20, rows)),
      cols: Math.max(1, Math.min(12, cols)),
      x: (window.state?.marginInside || 72) + 20,
      y: (window.state?.marginTop || 54) + 20,
      w: 240,
      h: 120,
      z: items.length + 4,
      layer: window.state?.activeLayer || "Default"
    };
    items.push(obj);
    window.selectedIds = [obj.id];
    lastTouchedItemId = obj.id;
    window.switchActiveTool?.("pointer");
    window.renderPage();
    return true;
  }

  // ३. थेट शेप इन्सर्ट करणे
  function aiInsertShapeDirect(shapeId = "oval", color = null) {
    if (typeof window.insertCustomShape !== "function") return false;
    window.insertCustomShape(shapeId);
    const items = window.getActiveItems?.() || [];
    const added = items[items.length - 1];
    if (added) {
      lastTouchedItemId = added.id;
      if (color) {
        added.stroke = color;
        if (added.type !== "borderFrame") added.fill = color;
        window.renderPage?.();
      }
    }
    return true;
  }

  // ४. मजकूर पानावर थेट टाकणे
  function aiTypeTextOnPage(textToType, opts = {}) {
    const cleanText = String(textToType || "").trim();
    if (!cleanText || typeof window.getActiveItems !== "function" || typeof window.renderPage !== "function") {
      return false;
    }

    window.pushUndo?.();
    const items = window.getActiveItems();
    const box = typeof window.getEffectivePageBox === "function"
      ? window.getEffectivePageBox()
      : { x: 72, y: 54, w: 320, h: 70 };

    const fontVal = opts.font || document.getElementById("fontFamily")?.value || "'Noto Sans Devanagari', Mangal, sans-serif";
    const sizeVal = opts.size || parseFloat(document.getElementById("fontSize")?.value) || 18;
    const colorVal = opts.color || window.state?.activeStroke || "#000000";

    const newObj = {
      id: Date.now() + Math.random(),
      type: "text",
      text: cleanText,
      richHtml: opts.bold ? `<b>${escapeAiHtml(cleanText)}</b>` : escapeAiHtml(cleanText),
      font: fontVal,
      size: sizeVal,
      leading: Math.round(sizeVal * 1.3),
      stroke: colorVal,
      bold: !!opts.bold,
      italic: !!opts.italic,
      underline: !!opts.underline,
      align: opts.align || "left",
      x: box.x + 20,
      y: box.y + 20 + ((items.length * 22) % 260),
      w: Math.max(220, Math.min(box.w - 40, cleanText.length * 14 + 40)),
      h: 54,
      z: items.length + 4,
      layer: window.state?.activeLayer || "Default"
    };

    items.push(newObj);
    window.selectedIds = [newObj.id];
    lastTouchedItemId = newObj.id;
    window.switchActiveTool?.("pointer");
    window.renderPage();
    return true;
  }

  // ५. विशिष्ट शब्द शोधून स्टाइल देणे
  function aiFindAndStyleWord(targetWord, options = {}) {
    const word = String(targetWord || "").trim();
    if (!word || typeof window.getActiveItems !== "function" || typeof window.renderPage !== "function") {
      return false;
    }

    window.pushUndo?.();
    const items = window.getActiveItems();
    const re = new RegExp(`(${escapeAiRegExp(word)})`, "g");
    let foundCount = 0;

    items.forEach((it) => {
      if (it.type !== "text" && it.type !== "customShape" && it.type !== "borderFrame") return;
      if (!it.text || !it.text.includes(word)) return;

      const baseHtml = it.richHtml || escapeAiHtml(it.text);
      const tmp = document.createElement("div");
      tmp.innerHTML = baseHtml;

      const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.includes(word)) textNodes.push(node);
      }

      textNodes.forEach((tn) => {
        const parts = tn.nodeValue.split(re);
        if (parts.length <= 1) return;
        const frag = document.createDocumentFragment();

        parts.forEach((part) => {
          if (!part) return;
          if (part === word) {
            const span = document.createElement("span");
            span.className = "pm-sel-span";
            if (options.bold) span.style.fontWeight = "bold";
            if (options.italic) span.style.fontStyle = "italic";
            if (options.underline) span.style.textDecoration = "underline";
            if (options.color) span.style.color = options.color;
            if (options.size) span.style.fontSize = options.size + "px";
            if (options.font) {
              span.style.fontFamily = options.font;
              span.dataset.lockedFont = options.font;
            }
            span.textContent = part;
            frag.appendChild(span);
            foundCount++;
          } else {
            frag.appendChild(document.createTextNode(part));
          }
        });

        tn.parentNode.replaceChild(frag, tn);
      });

      it.richHtml = tmp.innerHTML;
      it.text = tmp.textContent;
      window.selectedIds = [it.id];
      lastTouchedItemId = it.id;
    });

    if (foundCount > 0) {
      window.renderPage();
      return true;
    }
    return false;
  }

  // ६. मजकूर बदलणे (Replace Text: "<जुना> ऐवजी <नवीन> कर")
  function aiReplaceTextOnPage(oldWord, newWord) {
    if (!oldWord || typeof window.getActiveItems !== "function" || typeof window.renderPage !== "function") return false;
    const items = window.getActiveItems();
    let changed = false;
    window.pushUndo?.();
    items.forEach((it) => {
      if (typeof it.text === "string" && it.text.includes(oldWord)) {
        it.text = it.text.split(oldWord).join(newWord);
        if (typeof it.richHtml === "string") {
          it.richHtml = it.richHtml.split(oldWord).join(newWord);
        }
        lastTouchedItemId = it.id;
        changed = true;
      }
    });
    if (changed) window.renderPage();
    return changed;
  }

  // ७. दिशा/पोझिशन सरकवणे (Move / Nudge)
  function aiMoveTarget(clean) {
    const targets = getTargetItems();
    if (!targets.length) return false;
    const numMatch = clean.match(/(\d+)/);
    const step = numMatch ? parseInt(numMatch[1], 10) : 25;

    let dx = 0, dy = 0;
    if (/खाली|down|below|bottom/i.test(clean)) dy = step;
    if (/वर|up|above|top/i.test(clean)) dy = -step;
    if (/उजवी|right/i.test(clean)) dx = step;
    if (/डावी|left/i.test(clean)) dx = -step;

    if (dx === 0 && dy === 0) return false;
    window.pushUndo?.();
    targets.forEach((it) => {
      if (it.locked) return;
      it.x = Math.round(((it.x || 0) + dx) * 100) / 100;
      it.y = Math.round(((it.y || 0) + dy) * 100) / 100;
    });
    window.renderPage?.();
    return true;
  }

  // ८. आकार लहान-मोठा करणे (Resize / Scale)
  function aiResizeRelative(clean) {
    const targets = getTargetItems();
    if (!targets.length) return false;
    const isBigger = /मोठ|bigger|larger|increase|वाढव/i.test(clean);
    const isSmaller = /लहान|छोट|smaller|decrease|कमी\s*कर/i.test(clean);
    if (!isBigger && !isSmaller) return false;

    const factor = isBigger ? 1 : -1;
    window.pushUndo?.();
    targets.forEach((it) => {
      if (it.type === "text") {
        it.size = Math.max(8, Math.min(200, (it.size || 16) + factor * 4));
        it.leading = Math.round(it.size * 1.3);
      } else {
        it.w = Math.max(24, (it.w || 120) + factor * 25);
        it.h = Math.max(20, (it.h || 90) + factor * 20);
      }
    });
    window.renderPage?.();
    return true;
  }

  function extractTextToInsert(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;

    if (/वंशावळ|family\s*tree|circle|सर्कल|चौकोन|rectangle|triangle|त्रिकोण|star|स्टार|arrow|बाण|border|बॉर्डर|table|टेबल|new\s*page|नवीन\s*पेज|undo|अनडू|redo|रीडू|delete|डिलीट|हटव|zoom|झूम|सरकव|खाली\s*घे|वर\s*घे|मोठे\s*कर|लहान\s*कर/i.test(s) && !/असे\s*नाव|ase\s*nav|शब्द\s*टाईप|word\s*type|लिही|लिहा|टाईप/i.test(s)) {
      return null;
    }

    let m = s.match(/^(?:पेज\s*वर(?:ती)?\s*)?(.+?)\s*(?:असे\s*नाव|नाव|शब्द)?\s*(?:पेज\s*वर(?:ती)?)?\s*(?:add|insert|टाक|घाल|लिही|लिहा|टाईप)\s*(?:कर(?:ा)?)?$/i);
    if (m && m[1]) {
      const cleaned = m[1]
        .replace(/^(?:please\s+)?(?:insert|add|type|write)\s+/i, "")
        .replace(/\s+(?:word|text|name|on\s+page|page\s+varti|page\s+var)$/i, "")
        .trim();
      if (cleaned) return cleaned;
    }

    m = s.match(/^(?:please\s+)?(?:insert|add|type|write|put)\s+(.+?)(?:\s+(?:word|text|name|on\s+the\s+page|on\s+page|in\s+page))?$/i);
    if (m && m[1]) {
      const cleaned = m[1].replace(/\s+(?:ase\s+nav|as\s+name|असे\s*नाव)$/i, "").trim();
      if (cleaned) return cleaned;
    }

    m = s.match(/^(.+?)\s*(?:ase\s*nav|nav|shabd)?\s*(?:page\s*var(?:ti)?|panavar|panavarati)?\s*(?:add|tak|ghal|lihi|liha|type)\s*(?:kar(?:a)?)?$/i);
    if (m && m[1]) {
      const cleaned = m[1]
        .replace(/^(?:please\s+)?(?:insert|add|type|write)\s+/i, "")
        .replace(/\s+(?:word|text|name)$/i, "")
        .trim();
      if (cleaned) return cleaned;
    }

    return null;
  }

  function detectShapeId(clean) {
    if (/circle|सर्कल|गोल|वर्तुळ/i.test(clean)) return "oval";
    if (/round\s*box|rounded|गोल\s*चौकोन/i.test(clean)) return "roundRect";
    if (/right\s*triangle|काटकोन/i.test(clean)) return "rightTriangle";
    if (/triangle|त्रिकोण/i.test(clean)) return "triangle";
    if (/diamond|डायमंड/i.test(clean)) return "diamond";
    if (/pentagon|पंचकोन/i.test(clean)) return "pentagon";
    if (/hexagon|षटकोन/i.test(clean)) return "hexagon";
    if (/heptagon|सप्तकोन/i.test(clean)) return "heptagon";
    if (/octagon|अष्टकोन/i.test(clean)) return "octagon";
    if (/star|स्टार|तारा/i.test(clean)) return "star5";
    if (/left\s*arrow|डावा\s*बाण/i.test(clean)) return "arrowLeft";
    if (/up\s*arrow|वरचा\s*बाण/i.test(clean)) return "arrowUp";
    if (/down\s*arrow|खालचा\s*बाण/i.test(clean)) return "arrowDown";
    if (/arrow|बाण/i.test(clean)) return "arrowRight";
    if (/heart|हार्ट|हृदय/i.test(clean)) return "heart";
    if (/cloud|ढग/i.test(clean)) return "cloud";
    if (/shield|शिल्ड/i.test(clean)) return "shield";
    if (/crown|मुकुट/i.test(clean)) return "crown";
    if (/callout|स्पीच/i.test(clean)) return "calloutRect";
    if (/rect|rectangle|चौकोन|आयत|बॉक्स/i.test(clean) && !/text\s*box|margin\s*box|मार्जिन/i.test(clean)) return "rect";
    return null;
  }

  function detectColorHex(clean) {
    const colorMap = [
      { words: ["red", "लाल"], hex: "#ff0000" },
      { words: ["green", "हिरवा", "हिरवे"], hex: "#008000" },
      { words: ["blue", "निळा", "निळे"], hex: "#0000ff" },
      { words: ["yellow", "पिवळा", "पिवळे"], hex: "#ffff00" },
      { words: ["black", "काळा", "काळे"], hex: "#000000" },
      { words: ["white", "पांढरा", "पांढरे"], hex: "#ffffff" },
      { words: ["maroon", "मरून"], hex: "#800000" },
      { words: ["navy", "नेव्ही"], hex: "#000080" },
      { words: ["gray", "grey", "राखाडी"], hex: "#808080" }
    ];
    for (const c of colorMap) {
      if (c.words.some((w) => clean.includes(w))) return c.hex;
    }
    return null;
  }

  const DIRECT_ACTION_TABLE = [
    { keys: ["margin box", "मार्जिन बॉक्स", "पूर्ण पान टेक्स्ट"], fn: () => window.startDirectMarginTextBox?.() },
    { keys: ["edit text", "टेक्स्ट एडिट"], fn: () => window.editSelectedTextNow?.() },
    { keys: ["story", "स्टोरी"], fn: () => window.toggleStoryView?.() },
    { keys: ["bold", "बोल्ड"], fn: () => { getTargetItems(); window.toggleProp?.("bold"); } },
    { keys: ["italic", "इटालिक"], fn: () => { getTargetItems(); window.toggleProp?.("italic"); } },
    { keys: ["underline", "अंडरलाईन"], fn: () => { getTargetItems(); window.toggleProp?.("underline"); } },
    { keys: ["strike", "स्ट्राइक"], fn: () => { getTargetItems(); window.toggleProp?.("strike"); } },
    { keys: ["reverse", "रिव्हर्स"], fn: () => { getTargetItems(); window.toggleProp?.("reverse"); } },
    { keys: ["align left", "डावीकडे"], fn: () => { getTargetItems(); window.setAlign?.("left"); } },
    { keys: ["align center", "मध्यभागी", "सेंटर"], fn: () => { getTargetItems(); window.centerSelectedOnPage?.(); } },
    { keys: ["align right", "उजवीकडे"], fn: () => { getTargetItems(); window.setAlign?.("right"); } },
    { keys: ["justify", "जस्टिफाय"], fn: () => { getTargetItems(); window.setAlign?.("justify"); } },
    { keys: ["fit margin", "फिट मार्जिन"], fn: () => { getTargetItems(); window.fitBoxToPageMargin?.(); } },
    { keys: ["fit column", "फिट कॉलम"], fn: () => { getTargetItems(); window.fitBoxToColumnMargin?.(); } },
    { keys: ["bring to front", "सर्वात पुढे"], fn: () => { getTargetItems(); window.arrangeItem?.("front"); } },
    { keys: ["bring forward", "एक पुढे"], fn: () => { getTargetItems(); window.arrangeItem?.("forward"); } },
    { keys: ["send backward", "एक मागे"], fn: () => { getTargetItems(); window.arrangeItem?.("backward"); } },
    { keys: ["send to back", "सर्वात मागे"], fn: () => { getTargetItems(); window.arrangeItem?.("back"); } },
    { keys: ["lock", "लॉक"], fn: () => { getTargetItems(); window.toggleLock?.(); } },
    { keys: ["group", "ग्रुप"], fn: () => window.groupSelected?.() },
    { keys: ["ungroup", "अंग्रुप"], fn: () => window.ungroupSelected?.() },
    { keys: ["undo", "अनडू", "मागे घे"], fn: () => window.undoAction?.() },
    { keys: ["redo", "रीडू", "पुढे घे"], fn: () => window.redoAction?.() },
    { keys: ["duplicate", "डुप्लिकेट"], fn: () => { getTargetItems(); window.duplicateSelected?.(); } },
    { keys: ["copy", "कॉपी"], fn: () => { getTargetItems(); window.copyItem?.(); } },
    { keys: ["paste", "पेस्ट"], fn: () => window.pasteItem?.() },
    { keys: ["cut", "कट"], fn: () => { getTargetItems(); window.cutItem?.(); } },
    { keys: ["select all", "सर्व सिलेक्ट"], fn: () => window.selectAllItems?.() },
    { keys: ["deselect", "डीसिलेक्ट"], fn: () => window.deselectAllItems?.() },
    { keys: ["delete", "डिलीट", "हटव", "काढ"], fn: () => { getTargetItems(); window.deleteSelected?.(); } },
    { keys: ["new page", "add page", "नवीन पेज"], fn: () => window.addPage?.() },
    { keys: ["duplicate page", "पेज डुप्लिकेट"], fn: () => window.duplicateCurrentPage?.() },
    { keys: ["delete page", "remove page", "पेज हटव"], fn: () => window.removeCurrentPage?.() },
    { keys: ["next page", "पुढचे पेज"], fn: () => window.nextPage?.() },
    { keys: ["prev page", "previous page", "मागचे पेज"], fn: () => window.prevPage?.() },
    { keys: ["zoom in", "झूम इन"], fn: () => window.zoomStep?.(0.25) },
    { keys: ["zoom out", "झूम आऊट"], fn: () => window.zoomStep?.(-0.25) },
    { keys: ["zoom 100", "reset zoom", "नॉर्मल झूम"], fn: () => window.setZoom?.(1) },
    { keys: ["save project", "सेव्ह प्रोजेक्ट", "सेव्ह"], fn: () => window.saveProjectFileDirect?.() },
    { keys: ["export pdf", "pdf", "पीडीएफ"], fn: () => window.openPDFExportModal?.() },
    { keys: ["print", "प्रिंट"], fn: () => window.openPrintModal?.() },
    { keys: ["marathi numerals", "मराठी अंक"], fn: () => window.convertNumeralsInDoc?.() },
    { keys: ["read aloud", "वाचून दाखव"], fn: () => window.speakSelectedMarathi?.() },
    { keys: ["auto arrange", "ऑटो मांडणी"], fn: () => window.autoLayoutCurrentPage?.() }
  ];

  function executeSingleClause(clause) {
    const original = String(clause || "").trim();
    if (!original) return false;
    const clean = original.toLowerCase();

    const detectedFont = resolveAnyFontByName(clean);
    const detectedColor = detectColorHex(clean);
    const sizeMatch = clean.match(/(?:font\s*size|size|साईज|आकार)\s*(\d+)/);
    const detectedSize = sizeMatch ? parseInt(sizeMatch[1], 10) : null;
    const wantsBold = clean.includes("बोल्ड") || clean.includes("bold");
    const wantsItalic = clean.includes("इटालिक") || clean.includes("italic");
    const wantsUnderline = clean.includes("अंडरलाईन") || clean.includes("underline");

    // 1. "<जुना शब्द> ऐवजी <नवीन शब्द> कर" (Replace)
    const repMatch = original.match(/^(.+?)\s*(?:ऐवजी|च्या\s*जागी|instead\s*of)\s*(.+?)\s*(?:कर(?:ा)?|लिही|टाक)?$/i);
    if (repMatch && repMatch[1] && repMatch[2]) {
      return aiReplaceTextOnPage(repMatch[1].trim(), repMatch[2].trim());
    }

    // 2. वंशावळ थेट इन्सर्ट
    if (/वंशावळ|family\s*tree/i.test(clean)) {
      const topM = clean.match(/(?:वर|top)\s*(\d+)/i);
      const botM = clean.match(/(?:खाली|bottom|bot)\s*(\d+)/i);
      const thickM = clean.match(/(?:जाडी|thick|stroke)\s*([\d.]+)/i);
      return aiInsertFamilyTreeDirect({
        topBranches: topM ? parseInt(topM[1], 10) : 1,
        botBranches: botM ? parseInt(botM[1], 10) : 2,
        strokeWidth: thickM ? parseFloat(thickM[1]) : 2,
        color: detectedColor
      });
    }

    // 3. बॉर्डर थेट इन्सर्ट
    if (/border|बॉर्डर/i.test(clean)) {
      if (typeof window.insertPageBorderFrame === "function") {
        window.insertPageBorderFrame("doubleClassic");
        return true;
      }
    }

    // 4. टेबल थेट इन्सर्ट
    if (/table|टेबल/i.test(clean)) {
      const nums = clean.match(/\d+/g);
      return aiInsertTableDirect(nums?.[0] ? parseInt(nums[0], 10) : 3, nums?.[1] ? parseInt(nums[1], 10) : 3);
    }

    // 5. शेप थेट इन्सर्ट
    const shapeId = detectShapeId(clean);
    if (shapeId) {
      return aiInsertShapeDirect(shapeId, detectedColor);
    }

    // 6. शब्द शोधून स्टाइल देणे
    const findWordMatch = original.match(/(?:पेज\s*वर(?:ती)?\s*)?(.+?)\s*शब्द\s*सापड/i);
    if (findWordMatch && findWordMatch[1]) {
      return aiFindAndStyleWord(findWordMatch[1].trim(), {
        bold: wantsBold,
        italic: wantsItalic,
        underline: wantsUnderline,
        font: detectedFont,
        color: detectedColor,
        size: detectedSize
      });
    }

    // 7. मजकूर थेट टाकणे
    const extractedText = extractTextToInsert(original);
    if (extractedText) {
      return aiTypeTextOnPage(extractedText, {
        bold: wantsBold,
        italic: wantsItalic,
        underline: wantsUnderline,
        font: detectedFont,
        color: detectedColor,
        size: detectedSize
      });
    }

    // 8. दिशा सरकवणे (Move / Nudge)
    if (/सरकव|थोडे\s*(?:खाली|वर|डावी|उजवी)|move\s+(?:up|down|left|right)/i.test(clean)) {
      if (aiMoveTarget(clean)) return true;
    }

    // 9. सापेक्ष लहान-मोठे करणे
    if (aiResizeRelative(clean)) return true;

    let didSomething = false;
    const targets = getTargetItems();

    if (detectedSize && targets.length && typeof window.setQuickFontSize === "function") {
      window.setQuickFontSize(detectedSize);
      didSomething = true;
    }

    if (detectedColor && targets.length && typeof window.applySwatch === "function") {
      window.applySwatch(detectedColor, "both");
      didSomething = true;
    }

    if (detectedFont && targets.length) {
      window.pushUndo?.();
      targets.forEach((it) => {
        it.font = detectedFont;
        if (wantsBold) it.bold = true;
      });
      window.renderPage?.();
      didSomething = true;
    }

    for (const entry of DIRECT_ACTION_TABLE) {
      if (entry.keys.some((k) => clean.includes(k))) {
        entry.fn();
        didSomething = true;
        break;
      }
    }

    return didSomething;
  }

  window.PM_AI_CUSTOM_SOLVER = null;

  window.runPageMakerAICommand = async function (rawText) {
    if (!rawText) return false;
    const text = String(rawText).trim();

    if (/शब्द\s*सापड/i.test(text) || extractTextToInsert(text)) {
      if (executeSingleClause(text)) return true;
    }

    const parts = text
      .split(/\s*(?:,|आणि|मग|नंतर|तसेच|\band\b|\bthen\b)\s*/i)
      .map((s) => s.trim())
      .filter(Boolean);

    let anySuccess = false;
    for (const part of parts) {
      if (executeSingleClause(part)) {
        anySuccess = true;
      }
    }

    if (anySuccess) return true;

    if (typeof window.PM_AI_CUSTOM_SOLVER === "function") {
      try {
        const solved = await window.PM_AI_CUSTOM_SOLVER(text);
        if (solved) return true;
      } catch (e) {
        console.warn("AI Solver error:", e);
      }
    }

    // शेवटचा स्मार्ट पर्याय: कोणतीही अ‍ॅक्शन नसलेला साधा मजकूर/नाव असल्यास थेट पानावर टाकणे
    if (text.length >= 2 && !/^(?:undo|redo|delete|clear|zoom|save|print|pdf)$/i.test(text)) {
      return aiTypeTextOnPage(text);
    }

    return false;
  };

  function mountAICommandBar() {
    if (document.getElementById("pmAiCmdBar")) return;
    const touchStrip = document.querySelector(".touch-strip");
    if (!touchStrip || !touchStrip.parentElement) return;

    const bar = document.createElement("div");
    bar.id = "pmAiCmdBar";
    bar.style.cssText = "display:flex;gap:4px;align-items:center;padding:3px 6px;background:#dbeafe;border-bottom:1px solid #60a5fa;flex-shrink:0;z-index:44;";
    bar.innerHTML = `
      <span style="font-size:11px;font-weight:bold;color:#1e3a8a;white-space:nowrap;">AI CMD:</span>
      <input id="pmAiCmdInput" type="text" placeholder="कोणतीही कमांड द्या (उदा. वंशावळ टाक, त्याला लाल कर, मोठे कर)..." style="flex:1;min-width:120px;height:24px;padding:2px 8px;font-size:11.5px;border:1px solid #3b82f6;border-radius:3px;background:#fff;color:#000;user-select:text;" />
      <button type="button" id="pmAiCmdRunBtn" style="height:24px;padding:0 10px;font-size:11px;font-weight:bold;background:#1d4ed8;color:#fff;border:none;border-radius:3px;cursor:pointer;">Run</button>
      <button type="button" id="pmAiMicBtn" title="बोलून कमांड द्या" style="height:24px;padding:0 8px;font-size:11px;font-weight:bold;background:#15803d;color:#fff;border:none;border-radius:3px;cursor:pointer;">🎤</button>
      <span id="pmAiStatusText" style="font-size:10.5px;font-weight:bold;color:#1e3a8a;white-space:nowrap;">Ready</span>
    `;
    touchStrip.insertAdjacentElement("afterend", bar);

    const inp = document.getElementById("pmAiCmdInput");
    const runBtn = document.getElementById("pmAiCmdRunBtn");
    const micBtn = document.getElementById("pmAiMicBtn");

    async function triggerCmd() {
      const val = inp.value.trim();
      if (!val) return;
      cmdHistory.push(val);
      historyIndex = cmdHistory.length;
      const ok = await window.runPageMakerAICommand(val);
      if (ok) {
        showAiToast("✓ Done");
      } else {
        showAiToast("⚠ Not matched", true);
      }
      inp.value = "";
    }

    runBtn.addEventListener("click", triggerCmd);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerCmd();
      } else if (e.key === "ArrowUp" && cmdHistory.length) {
        e.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        inp.value = cmdHistory[historyIndex] || "";
      } else if (e.key === "ArrowDown" && cmdHistory.length) {
        e.preventDefault();
        historyIndex = Math.min(cmdHistory.length, historyIndex + 1);
        inp.value = cmdHistory[historyIndex] || "";
      }
    });

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec && micBtn) {
      micBtn.addEventListener("click", () => {
        const rec = new SpeechRec();
        rec.lang = "mr-IN";
        rec.interimResults = false;
        micBtn.textContent = "🎙️...";
        rec.onresult = async (ev) => {
          const spoken = ev.results?.[0]?.[0]?.transcript || "";
          inp.value = spoken;
          if (spoken) {
            const ok = await window.runPageMakerAICommand(spoken);
            showAiToast(ok ? "✓ Done" : "⚠ Check", !ok);
          }
        };
        rec.onend = () => { micBtn.textContent = "🎤"; };
        rec.onerror = () => { micBtn.textContent = "🎤"; };
        rec.start();
      });
    } else if (micBtn) {
      micBtn.style.opacity = "0.5";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAICommandBar);
  } else {
    mountAICommandBar();
  }
})();
