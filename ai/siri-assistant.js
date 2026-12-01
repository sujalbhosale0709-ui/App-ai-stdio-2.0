(function () {
  const cssLink = document.createElement("link");
  cssLink.rel = "stylesheet";
  cssLink.href = "ai/siri-assistant.css";
  document.head.appendChild(cssLink);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn("तुमच्या ब्राउझरमध्ये Speech Recognition उपलब्ध नाही.");
    return;
  }

  let state = "SLEEP"; // SLEEP | ASK_NEED | ACTIVE
  let selectedEl = null;
  let zoomLevel = 1;
  let isSpeaking = false;

  const widget = document.createElement("div");
  widget.id = "ai-siri-widget";
  widget.innerHTML = `
    <div id="ai-siri-orb" title="क्लिक करा किंवा 'हे सिरी' म्हणा"></div>
    <div id="ai-siri-text">Siri तयार आहे ('हे सिरी' म्हणा)</div>
  `;
  document.body.appendChild(widget);

  const statusText = document.getElementById("ai-siri-text");
  const orb = document.getElementById("ai-siri-orb");

  function setStatus(msg, isActive = false) {
    statusText.textContent = msg;
    widget.classList.toggle("active", isActive);
  }

  function speak(text, callback) {
    window.speechSynthesis.cancel();
    isSpeaking = true;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = window.SiriConfig.language;
    utter.rate = window.SiriConfig.voiceRate;
    setStatus(text, state !== "SLEEP");
    utter.onend = () => {
      isSpeaking = false;
      if (callback) callback();
    };
    utter.onerror = () => {
      isSpeaking = false;
      if (callback) callback();
    };
    window.speechSynthesis.speak(utter);
  }

  function getWorkspace() {
    return (
      document.querySelector(".page.active") ||
      document.querySelector(".page") ||
      document.querySelector("#canvas") ||
      document.querySelector("main") ||
      document.body
    );
  }

  function centerElement(el) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const w = rect.width || parseFloat(el.style.width) || 200;
    const h = rect.height || parseFloat(el.style.height) || 150;
    el.style.position = "fixed";
    el.style.left = Math.max(10, Math.round((window.innerWidth - w) / 2)) + "px";
    el.style.top = Math.max(10, Math.round((window.innerHeight - h) / 2)) + "px";
    el.style.right = "auto";
    el.style.transform = "none";
    el.style.zIndex = "999990";
  }

  function selectObject(el) {
    if (!el) return;
    if (selectedEl) selectedEl.classList.remove("ai-voice-selected");
    selectedEl = el;
    selectedEl.classList.add("ai-voice-selected");
  }

  document.addEventListener("mousedown", (e) => {
    const item = e.target.closest(".ai-voice-item");
    if (!item) return;
    selectObject(item);

    const startX = e.clientX - item.offsetLeft;
    const startY = e.clientY - item.offsetTop;

    function onMove(ev) {
      item.style.transform = "none";
      item.style.left = ev.clientX - startX + "px";
      item.style.top = ev.clientY - startY + "px";
    }
    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  });

  // फक्त वंशावळ मोडल/पॉपअप मधील "Insert वंशावळ" बटण दाबून 0.1 सेकंदांत सेंटरला उमटवणे
  function insertVanshavaliInstant() {
    if (typeof window.openTreeBuilderModal === "function") {
      try {
        window.openTreeBuilderModal(true);
      } catch (e) {}
    }

    setTimeout(() => {
      const allContainers = Array.from(document.querySelectorAll("div, section, dialog, form"));
      const treeModal = allContainers.find((el) => {
        const txt = (el.innerText || "").toLowerCase();
        return (
          (txt.includes("वंशावळ") || txt.includes("family tree")) &&
          txt.includes("insert") &&
          !txt.includes("insert pages")
        );
      });

      let insertBtn = null;
      if (treeModal) {
        const btns = Array.from(treeModal.querySelectorAll("button, input[type='button'], input[type='submit']"));
        insertBtn = btns.find((b) => {
          const bTxt = (b.innerText || b.value || "").toLowerCase();
          return bTxt.includes("insert") && !bTxt.includes("page");
        });
      }

      if (!insertBtn) {
        const allBtns = Array.from(document.querySelectorAll("button, input[type='button'], input[type='submit']"));
        insertBtn = allBtns.find((b) => {
          const bTxt = (b.innerText || b.value || "").toLowerCase();
          return (bTxt.includes("वंशावळ") || bTxt.includes("family tree")) && !bTxt.includes("page");
        });
      }

      if (insertBtn) {
        insertBtn.click();
      }

      setTimeout(() => {
        const candidates = Array.from(
          document.querySelectorAll(".ai-voice-item, .tree-connector, [class*='tree' i], [id*='tree' i]")
        ).filter((el) => {
          const idOrCls = ((el.id || "") + " " + (el.className || "")).toLowerCase();
          return !idOrCls.includes("modal") && !idOrCls.includes("page");
        });

        const targetObj = candidates[candidates.length - 1] || document.querySelector(".ai-voice-item:last-of-type");
        if (targetObj) {
          targetObj.classList.add("ai-voice-item");
          centerElement(targetObj);
          selectObject(targetObj);
        }
      }, 60);
    }, 40);
  }

  function executeIntent(intent) {
    const target = getWorkspace();

    switch (intent.action) {
      case "START_VANSHAVALI":
        insertVanshavaliInstant();
        speak("वंशावळ सेंटरला ॲड केली आहे.");
        return;

      case "ADD_TEXT": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.contentEditable = "true";
        el.style.cssText = "font-size:20px;padding:8px 14px;color:#111827;background:#fff;border:1px solid #cbd5e1;";
        el.innerText = intent.content;
        document.body.appendChild(el);
        centerElement(el);
        selectObject(el);
        speak("मजकूर सेंटरला ॲड केला आहे.");
        return;
      }

      case "ADD_SHAPE": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.contentEditable = "true";
        const isCircle = intent.shape === "circle";
        const w = intent.size;
        const h = isCircle ? intent.size : Math.round(intent.size * 0.65);
        el.style.cssText = `
          width:${w}px;height:${h}px;
          border:3px solid ${intent.color};border-radius:${isCircle ? "50%" : "6px"};
          color:${intent.color};background:#ffffff;box-shadow:0 6px 18px rgba(0,0,0,0.18);
        `;
        document.body.appendChild(el);
        centerElement(el);
        selectObject(el);
        speak(isCircle ? "गोल सेंटरला ॲड केला आहे." : "बॉक्स सेंटरला ॲड केला आहे.");
        return;
      }

      case "ADD_LINE": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.style.cssText = `width:${intent.width}px;height:4px;background:${intent.color};`;
        document.body.appendChild(el);
        centerElement(el);
        selectObject(el);
        speak("रेषा सेंटरला ॲड केली आहे.");
        return;
      }

      case "ZOOM":
        zoomLevel = Math.min(2, Math.max(0.5, +(zoomLevel + intent.delta).toFixed(2)));
        target.style.zoom = zoomLevel;
        speak("झूम बदलले आहे.");
        return;

      case "PRINT":
        speak("प्रिंट विंडो उघडत आहे.");
        window.print();
        return;

      case "CLEAR_ALL":
        document.querySelectorAll(".ai-voice-item").forEach((n) => n.remove());
        selectedEl = null;
        speak("सर्व AI ऑब्जेक्ट्स साफ केले आहेत.");
        return;

      case "HELP":
        speak("वंशावळ, बॉक्स, गोल किंवा मजकूर ॲड म्हणा, लगेच सेंटरला ॲड होईल.");
        return;
    }

    if (!selectedEl) {
      selectedEl = document.querySelector(".ai-voice-item:last-of-type");
      if (selectedEl) selectObject(selectedEl);
    }

    if (!selectedEl) {
      speak("स्क्रीनवर कोणताही ऑब्जेक्ट नाही.");
      return;
    }

    const left = parseFloat(selectedEl.style.left) || 100;
    const top = parseFloat(selectedEl.style.top) || 100;
    const w = parseFloat(selectedEl.style.width) || selectedEl.offsetWidth || 150;
    const h = parseFloat(selectedEl.style.height) || selectedEl.offsetHeight || 100;

    switch (intent.action) {
      case "MOVE":
        selectedEl.style.transform = "none";
        if (intent.dir === "left") selectedEl.style.left = Math.max(0, left - intent.amount) + "px";
        if (intent.dir === "right") selectedEl.style.left = (left + intent.amount) + "px";
        if (intent.dir === "up") selectedEl.style.top = Math.max(0, top - intent.amount) + "px";
        if (intent.dir === "down") selectedEl.style.top = (top + intent.amount) + "px";
        speak("सरकवले आहे.");
        break;

      case "CENTER_OBJECT":
        centerElement(selectedEl);
        speak("सेंटरला ठेवले आहे.");
        break;

      case "SET_WIDTH":
        selectedEl.style.width = intent.value + "px";
        centerElement(selectedEl);
        speak(`रुंदी ${intent.value} केली आहे.`);
        break;

      case "SET_HEIGHT":
        selectedEl.style.height = intent.value + "px";
        centerElement(selectedEl);
        speak(`उंची ${intent.value} केली आहे.`);
        break;

      case "RESIZE":
        selectedEl.style.width = Math.max(30, w + intent.delta) + "px";
        selectedEl.style.height = Math.max(30, h + intent.delta) + "px";
        speak("साईझ बदलली आहे.");
        break;

      case "FONT_SIZE":
        selectedEl.style.fontSize = intent.size + "px";
        speak(`फॉन्ट साईझ ${intent.size} केली आहे.`);
        break;

      case "COLOR":
        selectedEl.style.borderColor = intent.color;
        selectedEl.style.color = intent.color;
        speak("रंग बदलला आहे.");
        break;

      case "ROTATE":
        selectedEl.style.transform = `rotate(${intent.deg}deg)`;
        speak(`${intent.deg} अंशात फिरवले आहे.`);
        break;

      case "DUPLICATE": {
        const clone = selectedEl.cloneNode(true);
        document.body.appendChild(clone);
        centerElement(clone);
        selectObject(clone);
        speak("कॉपी तयार केली आहे.");
        break;
      }

      case "DELETE":
        selectedEl.remove();
        selectedEl = null;
        speak("ऑब्जेक्ट काढून टाकला आहे.");
        break;

      default:
        speak(`तुम्ही म्हणालात: "${intent.raw}".`);
    }
  }

  function processSpeech(raw) {
    if (isSpeaking) return;
    const text = raw.trim().toLowerCase();
    if (!text) return;
    const cfg = window.SiriConfig;

    if (cfg.sleepWords.some((w) => text.includes(w))) {
      state = "SLEEP";
      speak("ठीक आहे, बाय सिरी!", () => {
        setStatus("Siri ऑफ आहे ('हे सिरी' म्हणा)", false);
      });
      return;
    }

    if (state === "SLEEP") {
      if (cfg.wakeWords.some((w) => text.includes(w))) {
        state = "ASK_NEED";
        speak("गरज आहे का?");
      }
      return;
    }

    if (state === "ASK_NEED") {
      if (cfg.confirmWords.some((w) => text.includes(w))) {
        state = "ACTIVE";
        speak("हो, सांगा काय काम करायचे आहे?");
      } else if (cfg.cancelWords.some((w) => text.includes(w))) {
        state = "SLEEP";
        speak("ठीक आहे.", () => setStatus("Siri ऑफ आहे ('हे सिरी' म्हणा)", false));
      }
      return;
    }

    if (state === "ACTIVE") {
      const intent = window.SiriBrain.understandIntent(raw);
      executeIntent(intent);
    }
  }

  const recognition = new SpeechRecognition();
  recognition.lang = window.SiriConfig.language;
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript;
    processSpeech(transcript);
  };

  recognition.onend = () => {
    try { recognition.start(); } catch (e) {}
  };

  orb.addEventListener("click", () => {
    try { recognition.start(); } catch (e) {}
    state = "ASK_NEED";
    speak("गरज आहे का?");
  });

  window.addEventListener("load", () => {
    try { recognition.start(); } catch (e) {}
  });
})();
