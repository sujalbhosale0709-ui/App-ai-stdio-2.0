// =========================================================================
// AI COMMANDS ENGINE + VOICE MIC + COMMAND BAR FOR PAGEMAKER
// (Separate file — app.js & style.css untouched)
// =========================================================================

const PM_AI_COMMAND_MAP = [
  // --- SHAPES (सर्कल, चौकोन, त्रिकोण, रेष, स्टार इ.) ---
  { keys: ["circle shape", "सर्कल shape", "सर्कल", "circle", "गोल", "वर्तुळ"], run: () => window.insertCustomShape?.("oval") },
  { keys: ["rectangle", "rect", "चौकोन", "आयत"], run: () => window.insertCustomShape?.("rect") },
  { keys: ["round box", "rounded", "गोल चौकोन"], run: () => window.insertCustomShape?.("roundRect") },
  { keys: ["triangle", "त्रिकोण"], run: () => window.insertCustomShape?.("triangle") },
  { keys: ["diamond", "डायमंड"], run: () => window.insertCustomShape?.("diamond") },
  { keys: ["pentagon", "पंचकोन"], run: () => window.insertCustomShape?.("pentagon") },
  { keys: ["hexagon", "षटकोन"], run: () => window.insertCustomShape?.("hexagon") },
  { keys: ["octagon", "अष्टकोन"], run: () => window.insertCustomShape?.("octagon") },
  { keys: ["star", "स्टार", "तारा"], run: () => window.insertCustomShape?.("star5") },
  { keys: ["arrow", "बाण"], run: () => window.insertCustomShape?.("arrowRight") },
  { keys: ["heart", "हार्ट"], run: () => window.insertCustomShape?.("heart") },
  { keys: ["cloud", "ढग"], run: () => window.insertCustomShape?.("cloud") },
  { keys: ["shield", "शिल्ड"], run: () => window.insertCustomShape?.("shield") },
  { keys: ["shapes gallery", "शेप्स गॅलरी", "शेप्स"], run: () => window.openShapesGallery?.() },
  { keys: ["border", "बॉर्डर", "फ्रेम"], run: () => window.openBorderFramesModal?.() },
  { keys: ["वंशावळ", "family tree", "ट्री"], run: () => window.openTreeBuilderModal?.() },

  // --- TEXT & MARGIN BOX ---
  { keys: ["margin box", "मार्जिन बॉक्स", "पूर्ण पान टेक्स्ट"], run: () => window.startDirectMarginTextBox?.() },
  { keys: ["edit text", "टेक्स्ट एडिट", "लिहा"], run: () => window.editSelectedTextNow?.() },
  { keys: ["story", "स्टोरी"], run: () => window.toggleStoryView?.() },

  // --- FORMATTING & ALIGNMENT ---
  { keys: ["bold", "बोल्ड"], run: () => window.toggleProp?.("bold") },
  { keys: ["italic", "इटालिक"], run: () => window.toggleProp?.("italic") },
  { keys: ["underline", "अंडरलाईन"], run: () => window.toggleProp?.("underline") },
  { keys: ["strike", "स्ट्राइक"], run: () => window.toggleProp?.("strike") },
  { keys: ["reverse", "रिव्हर्स"], run: () => window.toggleProp?.("reverse") },
  { keys: ["align left", "left", "डावीकडे"], run: () => window.setAlign?.("left") },
  { keys: ["align center", "मध्यभागी"], run: () => window.setAlign?.("center") },
  { keys: ["align right", "right", "उजवीकडे"], run: () => window.setAlign?.("right") },
  { keys: ["justify", "जस्टिफाय"], run: () => window.setAlign?.("justify") },

  // --- POSITION, LAYER & TRANSFORM ---
  { keys: ["center on page", "पेजच्या मध्यभागी", "सेंटर"], run: () => window.centerSelectedOnPage?.() },
  { keys: ["bring to front", "front", "सर्वात पुढे"], run: () => window.arrangeItem?.("front") },
  { keys: ["bring forward", "एक पुढे"], run: () => window.arrangeItem?.("forward") },
  { keys: ["send backward", "एक मागे"], run: () => window.arrangeItem?.("backward") },
  { keys: ["send to back", "back", "सर्वात मागे"], run: () => window.arrangeItem?.("back") },
  { keys: ["lock", "लॉक"], run: () => window.toggleLock?.() },
  { keys: ["group", "ग्रुप"], run: () => window.groupSelected?.() },
  { keys: ["ungroup", "अंग्रुप"], run: () => window.ungroupSelected?.() },

  // --- EDIT & SELECTION ---
  { keys: ["undo", "अनडू", "मागे घे"], run: () => window.undoAction?.() },
  { keys: ["redo", "रीडू", "पुढे घे"], run: () => window.redoAction?.() },
  { keys: ["duplicate", "डुप्लिकेट"], run: () => window.duplicateSelected?.() },
  { keys: ["copy", "कॉपी"], run: () => window.copyItem?.() },
  { keys: ["paste", "पेस्ट"], run: () => window.pasteItem?.() },
  { keys: ["cut", "कट"], run: () => window.cutItem?.() },
  { keys: ["select all", "सर्व सिलेक्ट"], run: () => window.selectAllItems?.() },
  { keys: ["deselect", "डीसिलेक्ट"], run: () => window.deselectAllItems?.() },
  { keys: ["delete", "डिलीट", "हटव", "काढ"], run: () => window.deleteSelected?.() },

  // --- PAGE & VIEW ---
  { keys: ["new page", "add page", "नवीन पेज"], run: () => window.addPage?.() },
  { keys: ["duplicate page", "पेज डुप्लिकेट"], run: () => window.duplicateCurrentPage?.() },
  { keys: ["delete page", "remove page", "पेज हटव"], run: () => window.removeCurrentPage?.() },
  { keys: ["next page", "पुढचे पेज"], run: () => window.nextPage?.() },
  { keys: ["prev page", "previous page", "मागचे पेज"], run: () => window.prevPage?.() },
  { keys: ["zoom in", "झूम इन"], run: () => window.zoomStep?.(0.25) },
  { keys: ["zoom out", "झूम आऊट"], run: () => window.zoomStep?.(-0.25) },
  { keys: ["zoom 100", "reset zoom", "नॉर्मल झूम"], run: () => window.setZoom?.(1) },

  // --- FILE, SAVE, EXPORT & MODALS ---
  { keys: ["save project", "सेव्ह प्रोजेक्ट"], run: () => window.saveProjectFileDirect?.() },
  { keys: ["export pdf", "pdf", "पीडीएफ"], run: () => window.openPDFExportModal?.() },
  { keys: ["print", "प्रिंट"], run: () => window.openPrintModal?.() },
  { keys: ["find", "शोधा"], run: () => window.openFindChangeModal?.() },
  { keys: ["word count", "शब्द मोजा"], run: () => window.runWordCounter?.() },
  { keys: ["doc setup", "डॉक्युमेंट सेटअप"], run: () => window.openDocSetup?.() },
  { keys: ["table", "टेबल"], run: () => window.insertTableModal?.() },
  { keys: ["word ai", "वर्ड एआय"], run: () => window.openAIWordStyleModal?.() },
  { keys: ["proof", "प्रूफ"], run: () => window.openMarathiProofModal?.() },
  { keys: ["command search", "कमांड सर्च"], run: () => window.openCommandPalette?.() }
];

window.runPageMakerAICommand = function (rawText) {
  if (!rawText) return false;
  const clean = String(rawText).toLowerCase().trim();

  // 1. साईज कमांड (उदा. "size 24" किंवा "साईज 18")
  const sizeMatch = clean.match(/(?:font\s*size|size|साईज)\s*(\d+)/);
  if (sizeMatch && typeof window.setQuickFontSize === "function") {
    window.setQuickFontSize(parseInt(sizeMatch[1], 10));
    return true;
  }

  // 2. रंग कमांड (उदा. "red", "लाल", "blue", "निळा", "green", "हिरवा")
  const colorMap = {
    red: "#ff0000", लाल: "#ff0000",
    green: "#008000", हिरवा: "#008000",
    blue: "#0000ff", निळा: "#0000ff",
    yellow: "#ffff00", पिवळा: "#ffff00",
    black: "#000000", काळा: "#000000",
    white: "#ffffff", पांढरा: "#ffffff"
  };
  for (const [word, hex] of Object.entries(colorMap)) {
    if (clean.includes(word) && typeof window.applySwatch === "function") {
      window.applySwatch(hex, "both");
      return true;
    }
  }

  // 3. सर्व कमांड मॅप तपासा
  for (const entry of PM_AI_COMMAND_MAP) {
    if (entry.keys.some(k => clean.includes(k))) {
      entry.run();
      return true;
    }
  }

  return false;
};

// सोपा Command Input + Voice Mic बार (Touch Strip च्या खाली आपोआप जोडला जातो)
(function mountAICommandBar() {
  if (document.getElementById("pmAiCmdBar")) return;
  const touchStrip = document.querySelector(".touch-strip");
  if (!touchStrip || !touchStrip.parentElement) return;

  const bar = document.createElement("div");
  bar.id = "pmAiCmdBar";
  bar.style.cssText = "display:flex;gap:4px;align-items:center;padding:3px 6px;background:#dbeafe;border-bottom:1px solid #60a5fa;flex-shrink:0;z-index:44;";
  bar.innerHTML = `
    <span style="font-size:11px;font-weight:bold;color:#1e3a8a;white-space:nowrap;">AI CMD:</span>
    <input id="pmAiCmdInput" type="text" placeholder="उदा. सर्कल shape, नवीन पेज, बोल्ड, अनडू..." style="flex:1;min-width:120px;height:24px;padding:2px 8px;font-size:11.5px;border:1px solid #3b82f6;border-radius:3px;background:#fff;color:#000;user-select:text;" />
    <button type="button" id="pmAiCmdRunBtn" style="height:24px;padding:0 10px;font-size:11px;font-weight:bold;background:#1d4ed8;color:#fff;border:none;border-radius:3px;cursor:pointer;">Run</button>
    <button type="button" id="pmAiMicBtn" title="बोलून कमांड द्या" style="height:24px;padding:0 8px;font-size:11px;font-weight:bold;background:#15803d;color:#fff;border:none;border-radius:3px;cursor:pointer;">🎤</button>
  `;
  touchStrip.insertAdjacentElement("afterend", bar);

  const inp = document.getElementById("pmAiCmdInput");
  const runBtn = document.getElementById("pmAiCmdRunBtn");
  const micBtn = document.getElementById("pmAiMicBtn");

  function triggerCmd() {
    const val = inp.value.trim();
    if (!val) return;
    const ok = window.runPageMakerAICommand(val);
    if (!ok) {
      alert(`"${val}" ही कमांड ओळखली गेली नाही.`);
    }
    inp.value = "";
  }

  runBtn.addEventListener("click", triggerCmd);
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      triggerCmd();
    }
  });

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec && micBtn) {
    micBtn.addEventListener("click", () => {
      const rec = new SpeechRec();
      rec.lang = "mr-IN";
      rec.interimResults = false;
      micBtn.textContent = "🎙️...";
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || "";
        inp.value = spoken;
        if (spoken) window.runPageMakerAICommand(spoken);
      };
      rec.onend = () => { micBtn.textContent = "🎤"; };
      rec.onerror = () => { micBtn.textContent = "🎤"; };
      rec.start();
    });
  } else if (micBtn) {
    micBtn.style.opacity = "0.5";
  }
})();
