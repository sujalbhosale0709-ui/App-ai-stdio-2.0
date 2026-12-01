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

  hasAny(text, list) {
    return list.some((w) => text.includes(w));
  },

  understandIntent(text) {
    const t = text.toLowerCase().trim();

    const isAddAction = this.hasAny(t, [
      "add", "ॲड", "टाक", "बनव", "तयार", "काढ", "घे", "दे", "insert", "create", "draw"
    ]);

    // १. वंशावळ
    if (this.hasAny(t, ["वंशावळ", "vanshavali", "family tree"])) {
      return { action: "START_VANSHAVALI" };
    }

    // २. टेबल
    if (this.hasAny(t, ["टेबल", "table", "तक्ता"])) {
      return { action: "START_TABLE" };
    }

    // ३. गोल / सर्कल
    if (this.hasAny(t, ["गोल", "सर्कल", "circle"])) {
      return {
        action: "ADD_SHAPE",
        shape: "circle",
        size: this.extractNumber(t, 140),
        color: this.extractColor(t)
      };
    }

    // ४. मजकूर / टेक्स्ट
    if (isAddAction && this.hasAny(t, ["मजकूर", "टेक्स्ट", "text", "लिही"])) {
      const contentMatch = text.replace(/.*?(मजकूर|टेक्स्ट|text|लिही)\s*/i, "").trim();
      return { action: "ADD_TEXT", content: contentMatch || "नवीन मजकूर" };
    }

    // ५. रेषा
    if (this.hasAny(t, ["रेषा", "line"])) {
      return {
        action: "ADD_LINE",
        width: this.extractNumber(t, 250),
        color: this.extractColor(t)
      };
    }

    // ६. बॉक्स / चौकोन / शेप
    if (this.hasAny(t, ["बॉक्स", "चौकोन", "चौकोनी", "box", "rectangle", "shape", "शेप"])) {
      if (!this.hasAny(t, ["डावी", "उजवी", "सरकव", "हलव", "move"])) {
        return {
          action: "ADD_SHAPE",
          shape: "box",
          size: this.extractNumber(t, 160),
          color: this.extractColor(t)
        };
      }
    }

    if (isAddAction) {
      return {
        action: "ADD_SHAPE",
        shape: "box",
        size: this.extractNumber(t, 160),
        color: this.extractColor(t)
      };
    }

    // ७. हलवणे
    if (this.hasAny(t, ["डावीकडे", "डावी", "left"])) {
      return { action: "MOVE", dir: "left", amount: this.extractNumber(t, 30) };
    }
    if (this.hasAny(t, ["उजवीकडे", "उजवी", "right"])) {
      return { action: "MOVE", dir: "right", amount: this.extractNumber(t, 30) };
    }
    if (this.hasAny(t, ["वर", "up"])) {
      return { action: "MOVE", dir: "up", amount: this.extractNumber(t, 30) };
    }
    if (this.hasAny(t, ["खाली", "down"])) {
      return { action: "MOVE", dir: "down", amount: this.extractNumber(t, 30) };
    }
    if (this.hasAny(t, ["मध्यभागी", "center"])) {
      return { action: "CENTER_OBJECT" };
    }

    // ८. साईझ, रंग, रोटेशन, कॉपी, डिलीट
    if (this.hasAny(t, ["रुंदी", "width"])) return { action: "SET_WIDTH", value: this.extractNumber(t, 250) };
    if (this.hasAny(t, ["उंची", "height"])) return { action: "SET_HEIGHT", value: this.extractNumber(t, 200) };
    if (this.hasAny(t, ["वाढव", "मोठा कर"])) return { action: "RESIZE", delta: this.extractNumber(t, 30) };
    if (this.hasAny(t, ["कमी कर", "लहान कर"])) return { action: "RESIZE", delta: -this.extractNumber(t, 30) };

    if (this.hasAny(t, ["फॉन्ट", "अक्षर"])) {
      return { action: "FONT_SIZE", size: this.extractNumber(t, 20) };
    }
    if (this.hasAny(t, ["रंग", "colour", "color"])) {
      return { action: "COLOR", color: this.extractColor(t) };
    }
    if (this.hasAny(t, ["फिरव", "रोटेट", "rotate"])) {
      return { action: "ROTATE", deg: this.extractNumber(t, 45) };
    }
    if (this.hasAny(t, ["कॉपी", "डुप्लिकेट", "duplicate"])) {
      return { action: "DUPLICATE" };
    }
    if (this.hasAny(t, ["डिलीट", "काढून टाक", "हटव", "delete"])) {
      return { action: "DELETE" };
    }

    // ९. पेज कंट्रोल
    if (this.hasAny(t, ["झूम इन", "zoom in"])) return { action: "ZOOM", delta: 0.15 };
    if (this.hasAny(t, ["झूम आऊट", "zoom out"])) return { action: "ZOOM", delta: -0.15 };
    if (this.hasAny(t, ["प्रिंट", "print"])) return { action: "PRINT" };
    if (this.hasAny(t, ["पूर्ण पेज साफ", "सगळं पुसून टाक", "clear all"])) return { action: "CLEAR_ALL" };
    if (this.hasAny(t, ["मदत", "help"])) return { action: "HELP" };

    return { action: "UNKNOWN", raw: text };
  }
};
