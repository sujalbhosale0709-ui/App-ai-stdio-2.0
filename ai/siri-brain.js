window.SiriBrain = {
  extractNumber(text, fallback = null) {
    const wordMap = {
      "एक": 1, "दोन": 2, "तीन": 3, "चार": 4, "पाच": 5,
      "सहा": 6, "सात": 7, "आठ": 8, "नऊ": 9, "दहा": 10,
      "पंधरा": 15, "वीस": 20, "पंचवीस": 25, "तीस": 30,
      "चाळीस": 40, "पन्नास": 50, "शंभर": 100, "दोनशे": 200,
      "तीनशे": 300, "चारशे": 400, "पाचशे": 500, "सहाशे": 600
    };
    for (const [word, num] of Object.entries(wordMap)) {
      if (text.includes(word)) return num;
    }
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : fallback;
  },

  extractColor(text) {
    if (text.includes("लाल") || text.includes("red")) return "#dc2626";
    if (text.includes("निळा") || text.includes("blue")) return "#2563eb";
    if (text.includes("हिरवा") || text.includes("green")) return "#16a34a";
    if (text.includes("पिवळा") || text.includes("yellow")) return "#ca8a04";
    if (text.includes("गुलाबी") || text.includes("pink")) return "#db2777";
    if (text.includes("जांभळा") || text.includes("purple")) return "#7c3aed";
    if (text.includes("पांढरा") || text.includes("white")) return "#ffffff";
    if (text.includes("काळा") || text.includes("black")) return "#111827";
    return "#111827";
  },

  // शब्द नेमका आहे की नाही ते तपासणारा मदतनीस
  hasWord(text, words) {
    return words.some((w) => new RegExp(`(^|\\s|[^\\u0900-\\u097F])${w}($|\\s|[^\\u0900-\\u097F])`, "i").test(text));
  },

  understandIntent(text) {
    const t = text.toLowerCase().trim();

    // १. नवीन घटक तयार करणे (Add / टाक / बनव / काढ) — हे नेहमी MOVE च्या आधी तपासले जाईल
    const isAddAction =
      this.hasWord(t, ["add", "ॲड", "टाक", "बनव", "तयार", "काढ", "घे", "insert", "create", "draw"]);

    if (t.includes("वंशावळ") || t.includes("vanshavali") || t.includes("family tree")) {
      return { action: "START_VANSHAVALI" };
    }

    if (t.includes("टेबल") || t.includes("table") || t.includes("तक्ता")) {
      return { action: "START_TABLE" };
    }

    if (isAddAction && (t.includes("मजकूर") || t.includes("टेक्स्ट") || t.includes("text") || t.includes("लिही"))) {
      const contentMatch = text.replace(/.*?(मजकूर|टेक्स्ट|text|लिही)\s*/i, "").trim();
      return { action: "ADD_TEXT", content: contentMatch || "नवीन मजकूर" };
    }

    if (isAddAction && (t.includes("गोल") || t.includes("सर्कल") || t.includes("circle"))) {
      return { action: "ADD_SHAPE", shape: "circle", size: this.extractNumber(t, 120), color: this.extractColor(t) };
    }

    if (isAddAction && (t.includes("रेषा") || t.includes("line"))) {
      return { action: "ADD_LINE", width: this.extractNumber(t, 250), color: this.extractColor(t) };
    }

    if (
      isAddAction ||
      t.includes("बॉक्स") ||
      t.includes("चौकोन") ||
      t.includes("चौकोनी") ||
      t.includes("box") ||
      t.includes("rectangle")
    ) {
      if (!this.hasWord(t, ["डावीकडे", "डावी", "उजवीकडे", "उजवी", "वर", "खाली", "सरकव", "हलव", "move"])) {
        return { action: "ADD_SHAPE", shape: "box", size: this.extractNumber(t, 160), color: this.extractColor(t) };
      }
    }

    // २. हलवणे (फक्त स्पष्ट दिशा किंवा move/सरकव/हलव असेल तरच)
    const isMoveAction = this.hasWord(t, ["सरकव", "हलव", "move", "शिफ्ट", "shift"]);
    if (isMoveAction || this.hasWord(t, ["डावीकडे", "डावी", "left"])) {
      return { action: "MOVE", dir: "left", amount: this.extractNumber(t, 30) };
    }
    if (isMoveAction || this.hasWord(t, ["उजवीकडे", "उजवी", "right"])) {
      return { action: "MOVE", dir: "right", amount: this.extractNumber(t, 30) };
    }
    if (isMoveAction || this.hasWord(t, ["वर", "up"])) {
      return { action: "MOVE", dir: "up", amount: this.extractNumber(t, 30) };
    }
    if (isMoveAction || this.hasWord(t, ["खाली", "down"])) {
      return { action: "MOVE", dir: "down", amount: this.extractNumber(t, 30) };
    }
    if (t.includes("मध्यभागी") || t.includes("center")) {
      return { action: "CENTER_OBJECT" };
    }

    // ३. साईझ, रंग, रोटेशन, कॉपी, डिलीट
    if (t.includes("रुंदी") || t.includes("width")) return { action: "SET_WIDTH", value: this.extractNumber(t, 250) };
    if (t.includes("उंची") || t.includes("height")) return { action: "SET_HEIGHT", value: this.extractNumber(t, 200) };
    if (t.includes("वाढव") || t.includes("मोठा कर")) return { action: "RESIZE", delta: this.extractNumber(t, 30) };
    if (t.includes("कमी कर") || t.includes("लहान कर")) return { action: "RESIZE", delta: -this.extractNumber(t, 30) };

    if (t.includes("फॉन्ट") || t.includes("अक्षर")) {
      return { action: "FONT_SIZE", size: this.extractNumber(t, 20) };
    }
    if (t.includes("रंग") || t.includes("colour") || t.includes("color")) {
      return { action: "COLOR", color: this.extractColor(t) };
    }
    if (t.includes("फिरव") || t.includes("रोटेट") || t.includes("rotate")) {
      return { action: "ROTATE", deg: this.extractNumber(t, 45) };
    }
    if (t.includes("कॉपी") || t.includes("डुप्लिकेट") || t.includes("duplicate")) {
      return { action: "DUPLICATE" };
    }
    if (t.includes("डिलीट") || t.includes("काढून टाक") || t.includes("हटव") || t.includes("delete")) {
      return { action: "DELETE" };
    }

    // ४. पेज कंट्रोल
    if (t.includes("झूम इन") || t.includes("zoom in")) return { action: "ZOOM", delta: 0.15 };
    if (t.includes("झूम आऊट") || t.includes("zoom out")) return { action: "ZOOM", delta: -0.15 };
    if (t.includes("प्रिंट") || t.includes("print")) return { action: "PRINT" };
    if (t.includes("पूर्ण पेज साफ") || t.includes("सगळं पुसून टाक") || t.includes("clear all")) return { action: "CLEAR_ALL" };
    if (t.includes("मदत") || t.includes("help")) return { action: "HELP" };

    return { action: "UNKNOWN", raw: text };
  }
};
