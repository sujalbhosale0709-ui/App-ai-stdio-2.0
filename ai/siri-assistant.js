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

  // पेजचा कंटेनर शोधणे आणि सगळ्यात आधी सेंटरला ठेवणे
  function getPageContainer() {
    return (
      document.querySelector(".page.active") ||
      document.querySelector(".page") ||
      document.querySelector("#pageCanvas") ||
      document.querySelector("#canvas") ||
      document.body
    );
  }

  function placeAtPageCenter(el) {
    if (!el) return;
    const container = getPageContainer();
    const cRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const w = elRect.width || parseFloat(el.style.width) || 260;
    const h = elRect.height || parseFloat(el.style.height) || 180;

    if (container === document.body) {
      el.style.position = "fixed";
      el.style.left = Math.max(10, Math.round((window.innerWidth - w) / 2)) + "px";
      el.style.top = Math.max(10, Math.round((window.innerHeight - h) / 2)) + "px";
    } else {
      el.style.position = "absolute";
      el.style.left = Math.max(10, Math.round((cRect.width - w) / 2)) + "px";
      el.style.top = Math.max(10, Math.round((cRect.height - h) / 2)) + "px";
    }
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

  // बॉक्स न उघडता थेट वंशावळ पेजवर सेंटरला उमटवणे
  function insertVanshavaliDirectOnPage() {
    const container = getPageContainer();
    const nodes = 4;
    const width = Math.min(460, Math.max(240, (container.clientWidth || window.innerWidth) - 60));
    const height = 240;
    const thickness = 2;
    const color = "#111827";

    const treeBox = document.createElement("div");
    treeBox.className = "ai-voice-item ai-generated-vanshavali";
    treeBox.contentEditable = "true";
    treeBox.style.cssText = `
      width: ${width}px;
      height: ${height}px;
      border: ${thickness}px solid ${color};
      color: ${color};
      padding: 12px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      border-radius: 6px;
    `;

    const root = document.createElement("div");
    root.style.cssText = `border:${thickness}px solid ${color};padding:6px 14px;font-weight:bold;background:#fff;border-radius:4px;`;
    root.innerText = "मूळ पुरुष";

    const vLine = document.createElement("div");
    vLine.style.cssText = `width:${thickness}px;height:20px;background:${color};`;

    const hLine = document.createElement("div");
    hLine.style.cssText = `width:86%;height:${thickness}px;background:${color};`;

    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-around;width:100%;gap:8px;";

    for (let i = 1; i <= nodes; i++) {
      const branch = document.createElement("div");
      branch.style.cssText = "display:flex;flex-direction:column;align-items:center;flex:1;";
      branch.innerHTML = `
        <div style="width:${thickness}px;height:16px;background:${color};"></div>
        <div style="border:${thickness}px solid ${color};padding:5px;text-align:center;width:100%;font-size:12px;background:#fff;border-radius:4px;">टोक ${i}</div>
      `;
      row.appendChild(branch);
    }

    treeBox.append(root, vLine, hLine, row);
    container.appendChild(treeBox);
    placeAtPageCenter(treeBox);
    selectObject(treeBox);
  }

  // A to Z टूल्स थेट चालवणे (उदा. सेव्ह बटण दाबणे / फंक्शन चालवणे)
  function runAtoZTool(toolKey, toolDef) {
    for (const fnName of toolDef.fnNames || []) {
      if (typeof window[fnName] === "function") {
        if (Array.isArray(toolDef.args)) {
          window[fnName](...toolDef.args);
        } else {
          window[fnName]();
        }
        return true;
      }
    }

    // फंक्शन थेट window वर नसल्यास संबंधित बटण शोधून क्लिक करणे
    const btns = Array.from(document.querySelectorAll("button, [role='button'], input[type='button'], input[type='submit']"));
    const matchedBtn = btns.find((b) => {
      const txt = ((b.innerText || "") + " " + (b.title || "") + " " + (b.id || "") + " " + (b.getAttribute("onclick") || "")).toLowerCase();
      return (toolDef.fnNames || []).some((fn) => txt.includes(fn.toLowerCase())) ||
             (toolDef.textMatch || []).some((kw) => txt.includes(kw.toLowerCase()));
    });

    if (matchedBtn) {
      matchedBtn.click();
      return true;
    }

    return false;
  }

  function executeIntent(intent) {
    const container = getPageContainer();

    switch (intent.action) {
      case "INSERT_VANSHAVALI_DIRECT":
        insertVanshavaliDirectOnPage();
        speak("वंशावळ पेजच्या सेंटरला ॲड केली आहे.");
        return;

      case "ADD_SHAPE_CENTER": {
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
        container.appendChild(el);
        placeAtPageCenter(el);
        selectObject(el);
        speak(isCircle ? "गोल पेजच्या सेंटरला ॲड केला आहे." : "बॉक्स पेजच्या सेंटरला ॲड केला आहे.");
        return;
      }

      case "ADD_TEXT_CENTER": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.contentEditable = "true";
        el.style.cssText = "font-size:20px;padding:8px 14px;color:#111827;background:#fff;border:1px solid #cbd5e1;";
        el.innerText = intent.content;
        container.appendChild(el);
        placeAtPageCenter(el);
        selectObject(el);
        speak("मजकूर पेजच्या सेंटरला ॲड केला आहे.");
        return;
      }

      case "ADD_LINE_CENTER": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.style.cssText = `width:${intent.width}px;height:4px;background:${intent.color};`;
        container.appendChild(el);
        placeAtPageCenter(el);
        selectObject(el);
        speak("रेषा पेजच्या सेंटरला ॲड केली आहे.");
        return;
      }

      case "RUN_ATOZ_TOOL": {
        const ran = runAtoZTool(intent.toolKey, intent.toolDef);
        speak(ran ? `${intent.toolKey} काम पूर्ण केले आहे.` : `${intent.toolKey} साठी टूल सापडले नाही.`);
        return;
      }
    }

    if (!selectedEl) {
      selectedEl = document.querySelector(".ai-voice-item:last-of-type");
      if (selectedEl) selectObject(selectedEl);
    }

    if (!selectedEl) {
      speak("पेजवर कोणताही ऑब्जेक्ट नाही.");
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

      case "SET_WIDTH":
        selectedEl.style.width = intent.value + "px";
        placeAtPageCenter(selectedEl);
        speak(`रुंदी ${intent.value} केली आहे.`);
        break;

      case "SET_HEIGHT":
        selectedEl.style.height = intent.value + "px";
        placeAtPageCenter(selectedEl);
        speak(`उंची ${intent.value} केली आहे.`);
        break;

      case "RESIZE":
        selectedEl.style.width = Math.max(30, w + intent.delta) + "px";
        selectedEl.style.height = Math.max(30, h + intent.delta) + "px";
        speak("साईझ बदलली आहे.");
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
