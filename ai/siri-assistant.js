(function () {
  // CSS आपोआप लोड करणे
  const cssLink = document.createElement("link");
  cssLink.rel = "stylesheet";
  cssLink.href = "ai/siri-assistant.css";
  document.head.appendChild(cssLink);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn("तुमच्या ब्राउझरमध्ये Speech Recognition उपलब्ध नाही.");
    return;
  }

  let state = "SLEEP"; // SLEEP | ASK_NEED | ACTIVE | FLOW_QUESTIONS | CONFIRM
  let activeFlow = null; // VANSHAVALI | TABLE
  let stepIndex = 0;
  let flowData = {};
  let selectedEl = null;
  let zoomLevel = 1;

  // UI विजेट तयार करणे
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
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = window.SiriConfig.language;
    utter.rate = window.SiriConfig.voiceRate;
    setStatus(text, state !== "SLEEP");
    utter.onend = () => {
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

  function selectObject(el) {
    if (!el) return;
    if (selectedEl) selectedEl.classList.remove("ai-voice-selected");
    selectedEl = el;
    selectedEl.classList.add("ai-voice-selected");
  }

  // माउसने ड्रॅग आणि सिलेक्ट करण्याची सोय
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

  // पानावर वंशावळ उमटवणे
  function buildVanshavali(data) {
    const nodes = window.SiriBrain.extractNumber(data.nodes || "", 4);
    const height = window.SiriBrain.extractNumber(data.height || "", 320);
    const width = window.SiriBrain.extractNumber(data.width || "", 540);
    const thickness = window.SiriBrain.extractNumber(data.thickness || "", 2);
    const color = window.SiriBrain.extractColor(data.colour || "");
    const pos = data.position || "मध्यभागी";

    const target = getWorkspace();
    const box = document.createElement("div");
    box.className = "ai-voice-item ai-generated-vanshavali";
    box.contentEditable = "true";

    let leftCss = "50%";
    let transformCss = "translateX(-50%)";
    if (pos.includes("डावी")) {
      leftCss = "30px";
      transformCss = "none";
    } else if (pos.includes("उजवी")) {
      leftCss = `calc(100% - ${width + 30}px)`;
      transformCss = "none";
    }

    box.style.cssText = `
      position: absolute;
      top: 100px;
      left: ${leftCss};
      transform: ${transformCss};
      width: ${width}px;
      height: ${height}px;
      border: ${thickness}px solid ${color};
      color: ${color};
      padding: 16px;
      background: rgba(255,255,255,0.92);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      z-index: 1000;
    `;

    const title = data.extra && !data.extra.includes("नाही") ? data.extra : "मूळ पुरुष";
    const root = document.createElement("div");
    root.style.cssText = `border: ${thickness}px solid ${color}; padding: 6px 16px; font-weight: bold;`;
    root.innerText = title;

    const vLine = document.createElement("div");
    vLine.style.cssText = `width: ${thickness}px; height: 24px; background: ${color};`;

    const hLine = document.createElement("div");
    hLine.style.cssText = `width: 85%; height: ${thickness}px; background: ${color};`;

    const row = document.createElement("div");
    row.style.cssText = "display: flex; justify-content: space-around; width: 100%; gap: 8px;";

    for (let i = 1; i <= nodes; i++) {
      const branch = document.createElement("div");
      branch.style.cssText = "display: flex; flex-direction: column; align-items: center; flex: 1;";
      branch.innerHTML = `
        <div style="width:${thickness}px;height:18px;background:${color};"></div>
        <div style="border:${thickness}px solid ${color};padding:6px;text-align:center;width:100%;font-size:13px;">टोक ${i}</div>
      `;
      row.appendChild(branch);
    }

    box.append(root, vLine, hLine, row);
    target.appendChild(box);
    selectObject(box);
  }

  // पानावर टेबल उमटवणे
  function buildTable(data) {
    const rows = window.SiriBrain.extractNumber(data.rows || "", 3);
    const cols = window.SiriBrain.extractNumber(data.cols || "", 3);
    const color = window.SiriBrain.extractColor(data.colour || "");

    const target = getWorkspace();
    const wrapper = document.createElement("div");
    wrapper.className = "ai-voice-item";
    wrapper.style.cssText = "position:absolute;top:130px;left:120px;z-index:1000;background:#fff;";

    const table = document.createElement("table");
    table.style.cssText = `border-collapse:collapse;border:2px solid ${color};color:${color};`;

    for (let r = 0; r < rows; r++) {
      const tr = document.createElement("tr");
      for (let c = 0; c < cols; c++) {
        const td = document.createElement("td");
        td.contentEditable = "true";
        td.style.cssText = `border:1px solid ${color};padding:8px 16px;min-width:70px;`;
        td.innerText = r === 0 ? `शीर्षक ${c + 1}` : "";
        tr.appendChild(td);
      }
      table.appendChild(tr);
    }

    wrapper.appendChild(table);
    target.appendChild(wrapper);
    selectObject(wrapper);
  }

  // सर्व कमांड्स चालवणे
  function executeIntent(intent) {
    const target = getWorkspace();

    switch (intent.action) {
      case "START_VANSHAVALI":
        activeFlow = "VANSHAVALI";
        stepIndex = 0;
        flowData = {};
        state = "FLOW_QUESTIONS";
        speak(window.SiriConfig.vanshavaliSteps[0].question);
        return;

      case "START_TABLE":
        activeFlow = "TABLE";
        stepIndex = 0;
        flowData = {};
        state = "FLOW_QUESTIONS";
        speak(window.SiriConfig.tableSteps[0].question);
        return;

      case "ADD_TEXT": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.contentEditable = "true";
        el.style.cssText = "position:absolute;top:140px;left:140px;font-size:20px;padding:6px 10px;color:#111827;z-index:1000;";
        el.innerText = intent.content;
        target.appendChild(el);
        selectObject(el);
        speak("मजकूर पानावर जोडला आहे.");
        return;
      }

      case "ADD_SHAPE": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.contentEditable = "true";
        const isCircle = intent.shape === "circle";
        el.style.cssText = `
          position:absolute;top:150px;left:150px;
          width:${intent.size}px;height:${isCircle ? intent.size : Math.round(intent.size * 0.65)}px;
          border:2px solid ${intent.color};border-radius:${isCircle ? "50%" : "4px"};
          color:${intent.color};background:rgba(255,255,255,0.85);z-index:1000;
        `;
        target.appendChild(el);
        selectObject(el);
        speak("नवीन शेप तयार केला आहे.");
        return;
      }

      case "ADD_LINE": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.style.cssText = `position:absolute;top:180px;left:120px;width:${intent.width}px;height:3px;background:${intent.color};z-index:1000;`;
        target.appendChild(el);
        selectObject(el);
        speak("रेषा काढली आहे.");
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
        speak("तुम्ही वंशावळ, टेबल, बॉक्स, गोल, मजकूर तयार करू शकता आणि कोणताही ऑब्जेक्ट हलवणे, साईझ, रंग बदलणे किंवा डिलीट करणे बोलून करू शकता.");
        return;
    }

    // निवडलेल्या ऑब्जेक्टवरील कृती
    if (!selectedEl) {
      selectedEl = document.querySelector(".ai-voice-item:last-of-type");
      if (selectedEl) selectObject(selectedEl);
    }

    if (!selectedEl) {
      speak("सध्या पानावर कोणताही ऑब्जेक्ट निवडलेला नाही. आधी नवीन ऑब्जेक्ट तयार करा.");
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
        selectedEl.style.left = "50%";
        selectedEl.style.transform = "translateX(-50%)";
        speak("मध्यभागी ठेवले आहे.");
        break;

      case "SET_WIDTH":
        selectedEl.style.width = intent.value + "px";
        speak(`रुंदी ${intent.value} केली आहे.`);
        break;

      case "SET_HEIGHT":
        selectedEl.style.height = intent.value + "px";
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
        clone.style.left = (left + 30) + "px";
        clone.style.top = (top + 30) + "px";
        target.appendChild(clone);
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
        speak(`तुम्ही म्हणालात: "${intent.raw}". कृपया स्पष्ट कमांड सांगा.`);
    }
  }

  // मुख्य संवाद हाताळणी
  function processSpeech(raw) {
    const text = raw.trim().toLowerCase();
    const cfg = window.SiriConfig;

    // १. कधीही "बाय सिरी" बोलल्यास ऑफ होणे
    if (cfg.sleepWords.some((w) => text.includes(w))) {
      state = "SLEEP";
      activeFlow = null;
      speak("ठीक आहे, बाय सिरी! पुन्हा गरज पडल्यास हे सिरी म्हणा.", () => {
        setStatus("Siri ऑफ आहे ('हे सिरी' म्हणा)", false);
      });
      return;
    }

    // २. स्लीप मोडमध्ये "हे सिरी" ऐकणे
    if (state === "SLEEP") {
      if (cfg.wakeWords.some((w) => text.includes(w))) {
        state = "ASK_NEED";
        speak("गरज आहे का?");
      }
      return;
    }

    // ३. "गरज आहे का?" ला "हो" बोलल्यास ऑन होणे
    if (state === "ASK_NEED") {
      if (cfg.confirmWords.some((w) => text.includes(w))) {
        state = "ACTIVE";
        speak("हो, मी तयार आहे. सांगा काय काम करायचे आहे?");
      } else if (cfg.cancelWords.some((w) => text.includes(w))) {
        state = "SLEEP";
        speak("ठीक आहे.", () => setStatus("Siri ऑफ आहे ('हे सिरी' म्हणा)", false));
      }
      return;
    }

    // ४. स्टेप-बाय-स्टेप प्रश्नोत्तरे (वंशावळ किंवा टेबल)
    if (state === "FLOW_QUESTIONS") {
      const steps = activeFlow === "VANSHAVALI" ? cfg.vanshavaliSteps : cfg.tableSteps;
      const currentStep = steps[stepIndex];
      flowData[currentStep.key] = text;
      stepIndex++;

      if (stepIndex < steps.length) {
        speak(steps[stepIndex].question);
      } else {
        state = "CONFIRM";
        if (activeFlow === "VANSHAVALI") {
          speak(
            `टोके ${flowData.nodes}, height ${flowData.height}, width ${flowData.width}, thickness ${flowData.thickness}, position ${flowData.position}, colour ${flowData.colour}, इतर: ${flowData.extra}. Confirm आहे ना?`
          );
        } else {
          speak(`${flowData.rows} ओळी, ${flowData.cols} कॉलम्स आणि रंग ${flowData.colour}. Confirm आहे ना?`);
        }
      }
      return;
    }

    // ५. कन्फर्मेशन नंतर पानावर उमटवणे
    if (state === "CONFIRM") {
      if (cfg.confirmWords.some((w) => text.includes(w))) {
        if (activeFlow === "VANSHAVALI") buildVanshavali(flowData);
        if (activeFlow === "TABLE") buildTable(flowData);
        state = "ACTIVE";
        activeFlow = null;
        speak("कन्फर्म झाले, पानावर उमटवले आहे. पुढे काय करायचे?");
      } else if (cfg.cancelWords.some((w) => text.includes(w))) {
        state = "ACTIVE";
        activeFlow = null;
        speak("ठीक आहे, रद्द केले. नवीन काम सांगा.");
      }
      return;
    }

    // ६. ऑन असताना कोणत्याही वाक्याचा अर्थ लावून काम करणे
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
