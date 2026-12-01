window.SiriBrain = {
  // वेबसाईटवरील A to Z टूल्स आणि फंक्शन्सची सिंगल लिस्ट
  atozTools: {
    // A
    addPage: { fnNames: ["addPage", "insertPage"], textMatch: ["add page", "नवीन पेज"] },
    alignCenter: { fnNames: ["centerSelectedOnPage", "alignCenter"], textMatch: ["center", "सेंटर", "मध्यभागी"] },
    autoSave: { fnNames: ["toggleAutoSave"], textMatch: ["auto save", "ऑटो सेव्ह"] },

    // B
    bringToFront: { fnNames: ["arrangeItem"], args: ["front"], textMatch: ["bring to front", "पुढे आण", "फ्रंट"] },

    // C
    clearCache: { fnNames: ["clearSavedCache"], textMatch: ["clear cache", "कॅश साफ"] },
    closePub: { fnNames: ["closePublication"], textMatch: ["close", "बंद कर"] },
    copy: { fnNames: ["copyItem"], textMatch: ["copy", "कॉपी"] },
    cut: { fnNames: ["cutItem"], textMatch: ["cut", "कट"] },

    // D
    deleteItem: { fnNames: ["deleteSelected", "deleteSelectedItem"], textMatch: ["delete", "डिलीट", "काढून टाक", "हटव"] },
    deselectAll: { fnNames: ["deselectAllItems"], textMatch: ["deselect"] },
    docSetup: { fnNames: ["openDocSetup"], textMatch: ["document setup", "पेज सेटअप"] },
    duplicate: { fnNames: ["duplicateSelected", "duplicateItem"], textMatch: ["duplicate", "डुप्लिकेट"] },

    // E
    exportAll: { fnNames: ["exportChangesAll"], textMatch: ["export changes", "एक्सपोर्ट सर्व"] },
    exportPdf: { fnNames: ["openPDFExportModal"], textMatch: ["pdf", "पीडीएफ"] },

    // F
    fitMargin: { fnNames: ["fitBoxToPageMargin"], textMatch: ["fit to page", "मार्जिन"] },

    // G
    goToPage: { fnNames: ["goToPagePrompt"], textMatch: ["go to page", "पेजवर जा"] },

    // H
    history: { fnNames: ["openHistoryViewerModal"], textMatch: ["history", "हिस्ट्री"] },

    // I
    imageLib: { fnNames: ["openImageLibraryModal"], textMatch: ["image library", "इमेज लायब्ररी"] },
    inspector: { fnNames: ["openObjectInspectorModal"], textMatch: ["inspector", "प्रॉपर्टीज"] },

    // L
    lockToggle: { fnNames: ["toggleLock"], textMatch: ["lock", "लॉक", "अनलॉक"] },

    // N
    newPub: { fnNames: ["newPublication"], textMatch: ["new publication", "नवीन फाईल"] },
    nextPage: { fnNames: ["nextPage"], textMatch: ["next page", "पुढचे पेज"] },

    // P
    paste: { fnNames: ["pasteItem"], textMatch: ["paste", "पेस्ट"] },
    placeFile: { fnNames: ["placeExternalFile"], textMatch: ["place", "प्लेस"] },
    preferences: { fnNames: ["openPreferences"], textMatch: ["preferences", "सेटिंग्ज"] },
    prevPage: { fnNames: ["prevPage"], textMatch: ["prev page", "मागचे पेज"] },
    printDoc: { fnNames: ["openPrintModal"], textMatch: ["print", "प्रिंट"] },

    // R
    redo: { fnNames: ["redoAction"], textMatch: ["redo", "रिडू"] },
    revert: { fnNames: ["revertPublication"], textMatch: ["revert", "रिव्हर्ट"] },

    // S
    saveProject: { fnNames: ["saveProjectFileDirect", "saveProjectFileAsDirect"], textMatch: ["save", "सेव्ह", "साठव"] },
    selectAll: { fnNames: ["selectAllItems"], textMatch: ["select all", "सर्व निवड"] },
    sendToBack: { fnNames: ["arrangeItem"], args: ["back"], textMatch: ["send to back", "मागे ने", "बॅक"] },
    shapePadding: { fnNames: ["openShapeTextPaddingModal"], textMatch: ["padding", "पॅडिंग"] },
    storyEditor: { fnNames: ["toggleStoryView"], textMatch: ["story", "स्टोरी"] },

    // T
    treeVanshavali: {
      fnNames: ["createVanshavaliDirect", "insertVanshavaliDirect", "generateTreeDirect"],
      textMatch: ["वंशावळ", "vanshavali", "family tree", "ट्री"]
    },

    // U
    undo: { fnNames: ["undoAction"], textMatch: ["undo", "अंडू"] }
  },

  extractNumber(text, fallback = null) {
    const wordMap = {
      "एक": 1, "दोन": 2, "तीन": 3, "चार": 4, "पाच": 5,
      "सहा": 6, "सात": 7, "आठ": 8, "नऊ": 9, "दहा": 10,
      "पंधरा": 15, "वीस": 20, "तीस": 30, "चाळीस": 40,
      "पन्नास": 50, "शंभर": 100, "दोनशे": 200, "तीनशे": 300,
      "चारशे": 400, "पाचशे": 500
    };
    for (const [w, n] of Object.entries(wordMap)) {
      if (text.includes(w)) return n;
    }
    const m = text.match(/\d+/);
    return m ? parseInt(m[0], 10) : fallback;
  },

  extractColor(text) {
    if (text.includes("लाल") || text.includes("red")) return "#dc2626";
    if (text.includes("निळा") || text.includes("blue")) return "#2563eb";
    if (text.includes("हिरवा") || text.includes("green")) return "#16a34a";
    if (text.includes("पिवळा") || text.includes("yellow")) return "#ca8a04";
    if (text.includes("गुलाबी") || text.includes("pink")) return "#db2777";
    if (text.includes("काळा") || text.includes("black")) return "#111827";
    return "#111827";
  },

  understandIntent(text) {
    const t = text.toLowerCase().trim();

    // १. वंशावळ — बॉक्स न उघडता थेट सेंटरला
    if (t.includes("वंशावळ") || t.includes("vanshavali") || t.includes("family tree")) {
      return { action: "INSERT_VANSHAVALI_DIRECT" };
    }

    // २. शेप / बॉक्स / गोल / मजकूर / रेषा — थेट सेंटरला
    if (t.includes("गोल") || t.includes("सर्कल") || t.includes("circle")) {
      return { action: "ADD_SHAPE_CENTER", shape: "circle", size: this.extractNumber(t, 140), color: this.extractColor(t) };
    }
    if (t.includes("मजकूर") || t.includes("टेक्स्ट") || t.includes("text") || t.includes("लिही")) {
      const clean = text.replace(/.*?(मजकूर|टेक्स्ट|text|लिही)\s*/i, "").trim();
      return { action: "ADD_TEXT_CENTER", content: clean || "नवीन मजकूर" };
    }
    if (t.includes("रेषा") || t.includes("line")) {
      return { action: "ADD_LINE_CENTER", width: this.extractNumber(t, 240), color: this.extractColor(t) };
    }
    if (t.includes("बॉक्स") || t.includes("चौकोन") || t.includes("चौकोनी") || t.includes("box") || t.includes("shape") || t.includes("ॲड") || t.includes("add")) {
      return { action: "ADD_SHAPE_CENTER", shape: "box", size: this.extractNumber(t, 160), color: this.extractColor(t) };
    }

    // ३. A to Z टूल्स मधील कोणतीही कमांड (उदा. सेव्ह, डिलीट, कॉपी, पेस्ट, अंडू, प्रिंट इ.)
    for (const [toolKey, toolDef] of Object.entries(this.atozTools)) {
      if (toolDef.textMatch.some((kw) => t.includes(kw))) {
        return { action: "RUN_ATOZ_TOOL", toolKey, toolDef };
      }
    }

    // ४. हलवणे / साईझ / रंग / रोटेट
    if (t.includes("डावी")) return { action: "MOVE", dir: "left", amount: this.extractNumber(t, 30) };
    if (t.includes("उजवी")) return { action: "MOVE", dir: "right", amount: this.extractNumber(t, 30) };
    if (t.includes("वर")) return { action: "MOVE", dir: "up", amount: this.extractNumber(t, 30) };
    if (t.includes("खाली")) return { action: "MOVE", dir: "down", amount: this.extractNumber(t, 30) };
    if (t.includes("रुंदी") || t.includes("width")) return { action: "SET_WIDTH", value: this.extractNumber(t, 250) };
    if (t.includes("उंची") || t.includes("height")) return { action: "SET_HEIGHT", value: this.extractNumber(t, 200) };
    if (t.includes("वाढव") || t.includes("मोठा कर")) return { action: "RESIZE", delta: this.extractNumber(t, 30) };
    if (t.includes("कमी कर") || t.includes("लहान कर")) return { action: "RESIZE", delta: -this.extractNumber(t, 30) };
    if (t.includes("रंग") || t.includes("colour") || t.includes("color")) return { action: "COLOR", color: this.extractColor(t) };
    if (t.includes("फिरव") || t.includes("रोटेट") || t.includes("rotate")) return { action: "ROTATE", deg: this.extractNumber(t, 45) };

    return { action: "UNKNOWN", raw: text };
  }
};
