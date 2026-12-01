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

  let state = "SLEEP"; // SLEEP | ASK_NEED | ACTIVE | FLOW_QUESTIONS | CONFIRM
  let activeFlow = null; // VANSHAVALI | TABLE
  let stepIndex = 0;
  let flowData = {};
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

  function buildVanshavali(data) {
    const nodes = Math.max(1, Math.min(12, window.SiriBrain.extractNumber(data.nodes || "", 4)));
    const height = Math.max(180, Math.min(window.innerHeight - 100, window.SiriBrain.extractNumber(data.height || "", 320)));
    const width = Math.max(220, Math.min(window.innerWidth - 60, window.SiriBrain.extractNumber(data.width || "", 520)));
    const thickness = Math.max(1, Math.min(8, window.SiriBrain.extractNumber(data.thickness || "", 2)));
    const color = window.SiriBrain.extractColor(data.colour || "");
    const pos = (data.position || "मध्यभागी").toLowerCase();

    const appTreePayload = {
      nodes,
      branches: nodes,
      height,
      width,
      thickness,
      strokeWidth: thickness,
      position: pos,
      color,
      colour: color,
      title: data.extra && !data.extra.includes("नाही") ? data.extra : "मूळ पुरुष"
    };

    const possibleTreeFns = [
      "buildVanshavaliFromAI",
      "createVanshavaliFromAI",
      "generateVanshavali",
      "createVanshavali",
      "renderVanshavali",
      "buildFamilyTree",
      "createFamilyTree",
      "generateTreeFromData"
    ];

    for (const fnName of possibleTreeFns) {
      if (typeof window[fnName] === "function") {
        window[fnName](appTreePayload);
        return;
      }
    }

    if (typeof window.openTreeBuilderModal === "function") {
      try {
        window.openTreeBuilderModal(true);
        const modal = document.querySelector("#treeBuilderModal, .tree-modal, [id*='tree' i]");
        if (modal) {
          const inputs = modal.querySelectorAll("input, select");
          inputs.forEach((inp) => {
            const labelText = ((inp.id || "") + " " + (inp.name || "") + " " + (inp.placeholder || "")).toLowerCase();
            if (labelText.includes("node") || labelText.includes("branch") || labelText.includes("टोक")) inp.value = nodes;
            if (labelText.includes("width") || labelText.includes("रुंदी")) inp.value = width;
            if (labelText.includes("height") || labelText.includes("उंची")) inp.value = height;
            if (labelText.includes("thick") || labelText.includes("border") || labelText.includes("जाडी")) inp.value = thickness;
            if (labelText.includes("color") || labelText.includes("colour") || labelText.includes("रंग")) inp.value = color;
            inp.dispatchEvent(new Event("change", { bubbles: true }));
            inp.dispatchEvent(new Event("input", { bubbles: true }));
          });
          const applyBtn = modal.querySelector("button[type='submit'], .apply-btn, .generate-btn, button");
          if (applyBtn) applyBtn.click();
          return;
        }
      } catch (e) {
        console.warn("Tree builder modal integration fallback:", e);
      }
    }

    const box = document.createElement("div");
    box.className = "ai-voice-item ai-generated-vanshavali";
    box.contentEditable = "true";

    let leftVal = Math.round((window.innerWidth - width) / 2);
    if (pos.includes("डावी") || pos.includes("left")) {
      leftVal = 30;
    } else if (pos.includes("उजवी") || pos.includes("right")) {
      leftVal = Math.max(20, window.innerWidth - width - 30);
    }

    box.style.cssText = `
      position: fixed;
      top: 80px;
      left: ${leftVal}px;
      width: ${width}px;
      height: ${height}px;
      border: ${thickness}px solid ${color};
      color: ${color};
      padding: 14px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      z-index: 999990;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      border-radius: 6px;
    `;

    const title = appTreePayload.title;
    const root = document.createElement("div");
    root.style.cssText = `border: ${thickness}px solid ${color}; padding: 6px 16px; font-weight: bold; background: #fff; border-radius: 4px;`;
    root.innerText = title;

    const vLine = document.createElement("div");
    vLine.style.cssText = `width: ${thickness}px; height: 22px; background: ${color};`;

    const hLine = document.createElement("div");
    hLine.style.cssText = `width: 85%; height: ${thickness}px; background: ${color};`;

    const row = document.createElement("div");
    row.style.cssText = "display: flex; justify-content: space-around; width: 100%; gap: 8px;";

    for (let i = 1; i <= nodes; i++) {
      const branch = document.createElement("div");
      branch.style.cssText = "display: flex; flex-direction: column; align-items: center; flex: 1;";
      branch.innerHTML = `
        <div style="width:${thickness}px;height:18px;background:${color};"></div>
        <div style="border:${thickness}px solid ${color};padding:6px;text-align:center;width:100%;font-size:13px;background:#fff;border-radius:4px;">टोक ${i}</div>
      `;
      row.appendChild(branch);
    }

    box.append(root, vLine, hLine, row);
    document.body.appendChild(box);
    selectObject(box);
  }

  function buildTable(data) {
    const rows = Math.max(1, Math.min(20, window.SiriBrain.extractNumber(data.rows || "", 3)));
    const cols = Math.max(1, Math.min(12, window.SiriBrain.extractNumber(data.cols || "", 3)));
    const color = window.SiriBrain.extractColor(data.colour || "");

    const wrapper = document.createElement("div");
    wrapper.className = "ai-voice-item";
    wrapper.style.cssText = "position:fixed;top:110px;left:100px;z-index:999990;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,0.22);";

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
    document.body.appendChild(wrapper);
    selectObject(wrapper);
  }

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
        el.style.cssText = "position:fixed;top:120px;left:120px;font-size:20px;padding:8px 14px;color:#111827;background:#fff;border:1px solid #cbd5e1;z-index:999990;";
        el.innerText = intent.content;
        document.body.appendChild(el);
        selectObject(el);
        speak("मजकूर स्क्रीनवर जोडला आहे.");
        return;
      }

      case "ADD_SHAPE": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.contentEditable = "true";
        const isCircle = intent.shape === "circle";
        el.style.cssText = `
          position:fixed;top:130px;left:130px;
          width:${intent.size}px;height:${isCircle ? intent.size : Math.round(intent.size * 0.65)}px;
          border:3px solid ${intent.color};border-radius:${isCircle ? "50%" : "6px"};
          color:${intent.color};background:#ffffff;box-shadow:0 6px 18px rgba(0,0,0,0.18);z-index:999990;
        `;
        document.body.appendChild(el);
        selectObject(el);
        speak(isCircle ? "गोल शेप स्क्रीनवर तयार केला आहे." : "बॉक्स स्क्रीनवर तयार केला आहे.");
        return;
      }

      case "ADD_LINE": {
        const el = document.createElement("div");
        el.className = "ai-voice-item";
        el.style.cssText = `position:fixed;top:170px;left:120px;width:${intent.width}px;height:4px;background:${intent.color};z-index:999990;`;
        document.body.appendChild(el);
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

    if (!selectedEl) {
      selectedEl = document.querySelector(".ai-voice-item:last-of-type");
      if (selectedEl) selectObject(selectedEl);
    }

    if (!selectedEl) {
      speak("सध्या स्क्रीनवर कोणताही ऑब्जेक्ट नाही. आधी नवीन ऑब्जेक्ट तयार करा.");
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
        selectedEl.style.left = Math.max(0, Math.round((window.innerWidth - w) / 2)) + "px";
        selectedEl.style.transform = "none";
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
        document.body.appendChild(clone);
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

  function processSpeech(raw) {
    if (isSpeaking) return;
    const text = raw.trim().toLowerCase();
    if (!text) return;
    const cfg = window.SiriConfig;

    if (cfg.sleepWords.some((w) => text.includes(w))) {
      state = "SLEEP";
      activeFlow = null;
      speak("ठीक आहे, बाय सिरी! पुन्हा गरज पडल्यास हे सिरी म्हणा.", () => {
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
        speak("हो, मी तयार आहे. सांगा काय काम करायचे आहे?");
      } else if (cfg.cancelWords.some((w) => text.includes(w))) {
        state = "SLEEP";
        speak("ठीक आहे.", () => setStatus("Siri ऑफ आहे ('हे सिरी' म्हणा)", false));
      }
      return;
    }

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

    if (state === "CONFIRM") {
      const confirmList = [...cfg.confirmWords, "ओके", "ok"];
      if (confirmList.some((w) => text.includes(w))) {
        const flowToRun = activeFlow;
        const dataToRun = { ...flowData };
        state = "ACTIVE";
        activeFlow = null;
        stepIndex = 0;
        flowData = {};
        if (flowToRun === "VANSHAVALI") buildVanshavali(dataToRun);
        if (flowToRun === "TABLE") buildTable(dataToRun);
        speak("कन्फर्म झाले, वंशावळ स्क्रीनवर उमटवली आहे.");
      } else if (cfg.cancelWords.some((w) => text.includes(w))) {
        state = "ACTIVE";
        activeFlow = null;
        stepIndex = 0;
        flowData = {};
        speak("ठीक आहे, रद्द केले. नवीन काम सांगा.");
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
