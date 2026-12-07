(() => {
  "use strict";

  const STORAGE_KEY = "paris_fallakte_state_v2";

  const DEFAULT_STATE = {
    authenticated: false,
    unlockedStep: 1,
    currentStep: 1,
    solved: {
      station1: false,
      station2: false,
      station3: false,
    },
    // 0 = kein Tipp, 1 = Bob geöffnet, 2 = Bob + Justus geöffnet
    hints: {
      station1: 0,
      station2: 0,
      station3: 0,
    },
  };

  let state = loadState();
  let wrongAttemptCounter = 0;

  // =========================================================
  // 1. ZENTRALE CODE-NORMALISIERUNG & PRÜFUNG
  // =========================================================

  /**
   * Bereinigt Nutzereingaben tolerant für Code-Vergleiche:
   * - Kleinbuchstaben
   * - Alle Leerzeichen (vorne, hinten, dazwischen) entfernen
   * - Bindestriche (inkl. Gedankenstriche) entfernen
   */
  function normalizeCode(str) {
    if (typeof str !== "string") return "";
    return str.toLowerCase().replace(/[\s\-–—]+/g, "");
  }

  function isCodeAccepted(input, acceptedCodes = []) {
    const normalizedInput = normalizeCode(input);
    if (!normalizedInput) return false;
    return acceptedCodes.some((code) => normalizeCode(code) === normalizedInput);
  }

  function triggerInputError(inputEl, feedbackEl, message) {
    feedbackEl.textContent = message;
    feedbackEl.hidden = false;

    inputEl.classList.add("is-error");
    inputEl.classList.remove("is-shake");
    // Reflow erzwingen, damit Shake auch bei wiederholter Fehleingabe startet
    void inputEl.offsetWidth;
    inputEl.classList.add("is-shake");
  }

  function clearInputError(inputEl, feedbackEl) {
    inputEl.classList.remove("is-error", "is-shake");
    feedbackEl.hidden = true;
    feedbackEl.textContent = "";
  }

  // =========================================================
  // STATE & LOCALSTORAGE
  // =========================================================

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneFallback(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        authenticated: Boolean(parsed.authenticated),
        unlockedStep: Math.max(1, Math.min(3, Number(parsed.unlockedStep) || 1)),
        currentStep: Math.max(1, Math.min(3, Number(parsed.currentStep) || 1)),
        solved: {
          ...DEFAULT_STATE.solved,
          ...(parsed.solved || {}),
        },
        hints: {
          ...DEFAULT_STATE.hints,
          ...(parsed.hints || {}),
        },
      };
    } catch {
      return structuredCloneFallback(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Falls Private-Browsing-Speicher voll/blockiert ist, still fortfahren
    }
  }

  function structuredCloneFallback(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // =========================================================
  // DOM-REFERENZEN
  // =========================================================

  const dom = {
    caseTitle: document.getElementById("case-title"),
    caseSubtitle: document.getElementById("case-subtitle"),
    caseBadge: document.getElementById("case-number-badge"),

    stepper: document.getElementById("stepper"),
    stepButtons: Array.from(document.querySelectorAll(".step-btn")),

    views: {
      login: document.getElementById("view-login"),
      station1: document.getElementById("view-station1"),
      station2: document.getElementById("view-station2"),
      station3: document.getElementById("view-station3"),
    },

    // Login
    loginTitle: document.getElementById("login-title"),
    loginIntro: document.getElementById("login-intro"),
    loginForm: document.getElementById("login-form"),
    loginInput: document.getElementById("login-input"),
    loginFeedback: document.getElementById("login-feedback"),
    loginSubmit: document.getElementById("login-submit"),

    // Station 1
    s1Title: document.getElementById("s1-title"),
    s1Story: document.getElementById("s1-story"),
    s1SolvedBanner: document.getElementById("s1-solved-banner"),
    s1SolvedText: document.getElementById("s1-solved-text"),
    s1GotoS2Btn: document.getElementById("s1-goto-s2-btn"),
    s1Form: document.getElementById("s1-form"),
    s1InputLabel: document.getElementById("s1-input-label"),
    s1Input: document.getElementById("s1-input"),
    s1Feedback: document.getElementById("s1-feedback"),
    s1Submit: document.getElementById("s1-submit"),
    s1Hints: document.getElementById("s1-hints"),

    // Station 2
    s2Title: document.getElementById("s2-title"),
    s2Story: document.getElementById("s2-story"),
    s2AudioMount: document.getElementById("s2-audio-mount"),
    s2ContinueBtn: document.getElementById("s2-continue-btn"),
    s2Hints: document.getElementById("s2-hints"),

    // Station 3
    s3Title: document.getElementById("s3-title"),
    s3Story: document.getElementById("s3-story"),
    s3AudioToggle: document.getElementById("s3-audio-toggle"),
    s3AudioToggleLabel: document.getElementById("s3-audio-toggle-label"),
    s3PlayingPill: document.getElementById("s3-playing-pill"),
    s3AudioDrawer: document.getElementById("s3-audio-drawer"),
    s3AudioMount: document.getElementById("s3-audio-mount"),
    s3PlaceholderText: document.getElementById("s3-placeholder-text"),
    s3Hints: document.getElementById("s3-hints"),

    // Retro Audio Deck
    audioEl: document.getElementById("station2-audio"),
    audioParking: document.getElementById("audio-deck-parking"),
    retroDeck: document.getElementById("retro-deck"),
    deckStatusText: document.getElementById("deck-status-text"),
    deckTapeLabel: document.getElementById("deck-tape-label"),
    deckSubLabel: document.getElementById("deck-sub-label"),
    audioErrorBox: document.getElementById("audio-error-box"),
    audioCurrentTime: document.getElementById("audio-current-time"),
    audioDuration: document.getElementById("audio-duration"),
    audioScrubber: document.getElementById("audio-scrubber"),
    audioPlayBtn: document.getElementById("audio-play-btn"),
    audioPlayIcon: document.getElementById("audio-play-icon"),
    audioPlayLabel: document.getElementById("audio-play-label"),
    audioRewindBtn: document.getElementById("audio-rewind-btn"),

    resetBtn: document.getElementById("reset-btn"),
  };

  // =========================================================
  // 2. WIEDERVERWENDBARES 2-STUFIGES TIPP-SYSTEM
  // =========================================================

  function renderHintSystem(stationKey, containerEl) {
    const stationData = CASE_DATA.stations[stationKey];
    if (!stationData || !stationData.hints || !containerEl) return;

    const currentLevel = state.hints[stationKey] || 0;
    containerEl.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "hints-wrapper";

    const heading = document.createElement("p");
    heading.className = "hints-heading";
    heading.textContent = "Ermittlungshilfe";
    wrapper.appendChild(heading);

    // Stufe 1: Bob sichtbar, sobald Level >= 1
    if (currentLevel >= 1) {
      wrapper.appendChild(
        createHintCard("bob", "Bobs Recherche-Tipp", stationData.hints.bob)
      );
    }

    // Stufe 2: Justus sichtbar, sobald Level >= 2
    if (currentLevel >= 2) {
      wrapper.appendChild(
        createHintCard("justus", "Justus’ direkter Hinweis", stationData.hints.justus)
      );
    }

    // Button-Steuerung: Erst nur Bob, nach Klick auf Bob erscheint Justus
    if (currentLevel === 0) {
      const bobBtn = document.createElement("button");
      bobBtn.type = "button";
      bobBtn.className = "hint-trigger-btn hint-trigger-bob";
      bobBtn.innerHTML =
        '<span>Bobs Recherche-Tipp anzeigen</span><span aria-hidden="true">+</span>';
      bobBtn.addEventListener("click", () => {
        state.hints[stationKey] = 1;
        saveState();
        renderHintSystem(stationKey, containerEl);
      });
      wrapper.appendChild(bobBtn);
    } else if (currentLevel === 1) {
      const justusBtn = document.createElement("button");
      justusBtn.type = "button";
      justusBtn.className = "hint-trigger-btn hint-trigger-justus";
      justusBtn.innerHTML =
        '<span>Justus’ direkten Hinweis anzeigen</span><span aria-hidden="true">+</span>';
      justusBtn.addEventListener("click", () => {
        state.hints[stationKey] = 2;
        saveState();
        renderHintSystem(stationKey, containerEl);
      });
      wrapper.appendChild(justusBtn);
    }

    containerEl.appendChild(wrapper);
  }

  function createHintCard(character, title, text) {
    const card = document.createElement("div");
    card.className = `hint-card hint-card-${character}`;

    const header = document.createElement("div");
    header.className = "hint-card-header";
    header.textContent = title;

    const body = document.createElement("p");
    body.textContent = text;

    card.appendChild(header);
    card.appendChild(body);
    return card;
  }

  // =========================================================
  // 3. RETRO-ANRUFBEANTWORTER / AUDIO-CONTROLLER
  // =========================================================

  const audioController = (() => {
    const audio = dom.audioEl;
    const audioCfg = CASE_DATA.stations.station2.audio;
    let isSeeking = false;
    let hasLoadError = false;

    function formatTime(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function setDeckState(mode) {
      dom.retroDeck.dataset.state = mode;

      if (mode === "playing") {
        dom.deckStatusText.textContent = "PLAY · LÄUFT";
        dom.audioPlayIcon.textContent = "❚❚";
        dom.audioPlayLabel.textContent = "Pause";
        dom.audioPlayBtn.setAttribute("aria-label", "Pausieren");
        dom.s3PlayingPill.hidden = false;
      } else if (mode === "paused") {
        dom.deckStatusText.textContent = "PAUSE";
        dom.audioPlayIcon.textContent = "▶";
        dom.audioPlayLabel.textContent = "Fortsetzen";
        dom.audioPlayBtn.setAttribute("aria-label", "Fortsetzen");
        dom.s3PlayingPill.hidden = true;
      } else if (mode === "error") {
        dom.deckStatusText.textContent = "FEHLER";
        dom.audioPlayIcon.textContent = "!";
        dom.audioPlayLabel.textContent = "Kein Band";
        dom.s3PlayingPill.hidden = true;
      } else {
        dom.deckStatusText.textContent = "BEREIT";
        dom.audioPlayIcon.textContent = "▶";
        dom.audioPlayLabel.textContent = "Abspielen";
        dom.audioPlayBtn.setAttribute("aria-label", "Abspielen");
        dom.s3PlayingPill.hidden = true;
      }
    }

    function showError(message, disableControls = true) {
      hasLoadError = disableControls;
      dom.audioErrorBox.textContent = message;
      dom.audioErrorBox.hidden = false;
      dom.audioPlayBtn.disabled = disableControls;
      dom.audioRewindBtn.disabled = disableControls;
      dom.audioScrubber.disabled = disableControls;
      setDeckState("error");
    }

    function hideError() {
      hasLoadError = false;
      dom.audioErrorBox.hidden = true;
      dom.audioErrorBox.textContent = "";
      dom.audioPlayBtn.disabled = false;
      dom.audioRewindBtn.disabled = false;
      dom.audioScrubber.disabled = false;
    }

    function syncDuration() {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        dom.audioDuration.textContent = formatTime(audio.duration);
        dom.audioScrubber.max = String(audio.duration);
      }
    }

    function syncProgress() {
      if (isSeeking) return;
      dom.audioCurrentTime.textContent = formatTime(audio.currentTime);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        dom.audioScrubber.value = String(audio.currentTime);
      }
    }

    function init() {
      dom.deckTapeLabel.textContent = audioCfg.tapeLabel;
      dom.deckSubLabel.textContent = audioCfg.subLabel;

      // Kein Autoplay – nur Metadaten vorladen
      audio.src = audioCfg.src;
      audio.preload = "metadata";

      audio.addEventListener("loadedmetadata", () => {
        hideError();
        syncDuration();
        syncProgress();
        if (audio.paused) setDeckState("idle");
      });

      audio.addEventListener("durationchange", syncDuration);

      audio.addEventListener("canplay", () => {
        if (hasLoadError) {
          hideError();
          setDeckState("idle");
        }
        syncDuration();
      });

      audio.addEventListener("timeupdate", syncProgress);

      audio.addEventListener("play", () => {
        hideError();
        setDeckState("playing");
      });

      audio.addEventListener("pause", () => {
        if (!audio.ended && !hasLoadError) {
          setDeckState("paused");
        }
      });

      audio.addEventListener("ended", () => {
        setDeckState("idle");
        dom.audioCurrentTime.textContent = formatTime(audio.duration || 0);
      });

      audio.addEventListener("error", () => {
        showError(audioCfg.missingError, true);
      });

      // Play/Pause direkt im Click-Handler (iOS-Safari-konform)
      dom.audioPlayBtn.addEventListener("click", () => {
        if (hasLoadError) return;

        if (audio.paused) {
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.catch((err) => {
              // Unterscheide fehlende Quelle vs. Browser-Blockade
              if (audio.error || err.name === "NotSupportedError") {
                showError(audioCfg.missingError, true);
              } else {
                showError(audioCfg.playbackError, false);
              }
            });
          }
        } else {
          audio.pause();
        }
      });

      // 10 Sekunden zurückspulen
      dom.audioRewindBtn.addEventListener("click", () => {
        if (hasLoadError) return;
        audio.currentTime = Math.max(0, audio.currentTime - 10);
        syncProgress();
      });

      // Scrubber (Touch & Maus)
      dom.audioScrubber.addEventListener("pointerdown", () => {
        isSeeking = true;
      });

      dom.audioScrubber.addEventListener("input", () => {
        isSeeking = true;
        const targetTime = Number(dom.audioScrubber.value);
        dom.audioCurrentTime.textContent = formatTime(targetTime);
      });

      dom.audioScrubber.addEventListener("change", () => {
        const targetTime = Number(dom.audioScrubber.value);
        if (Number.isFinite(targetTime)) {
          audio.currentTime = targetTime;
        }
        isSeeking = false;
      });

      dom.audioScrubber.addEventListener("pointerup", () => {
        isSeeking = false;
      });
    }

    function mountInto(targetContainer) {
      if (targetContainer && dom.retroDeck.parentElement !== targetContainer) {
        targetContainer.appendChild(dom.retroDeck);
      }
    }

    function stopAndReset() {
      audio.pause();
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = 0;
      }
      if (!hasLoadError) {
        setDeckState("idle");
        syncProgress();
      }
    }

    return { init, mountInto, stopAndReset };
  })();

  // =========================================================
  // RENDERING & NAVIGATION
  // =========================================================

  function populateStaticContent() {
    dom.caseTitle.textContent = CASE_DATA.meta.title;
    dom.caseSubtitle.textContent = CASE_DATA.meta.subtitle;
    dom.caseBadge.textContent = CASE_DATA.meta.caseNumber;

    // Stepper-Labels
    dom.stepButtons[0].textContent = CASE_DATA.stations.station1.navLabel;
    dom.stepButtons[1].textContent = CASE_DATA.stations.station2.navLabel;
    dom.stepButtons[2].textContent = CASE_DATA.stations.station3.navLabel;

    // Login
    dom.loginTitle.textContent = CASE_DATA.login.title;
    dom.loginIntro.textContent = CASE_DATA.login.intro;
    dom.loginInput.placeholder = CASE_DATA.login.placeholder;
    dom.loginSubmit.textContent = CASE_DATA.login.buttonText;

    // Station 1
    const s1 = CASE_DATA.stations.station1;
    dom.s1Title.textContent = s1.title;
    dom.s1Story.textContent = s1.story;
    dom.s1InputLabel.textContent = s1.inputLabel;
    dom.s1Input.placeholder = s1.inputPlaceholder;
    dom.s1Submit.textContent = s1.submitText;
    dom.s1SolvedText.textContent = s1.solvedMessage;

    // Station 2
    const s2 = CASE_DATA.stations.station2;
    dom.s2Title.textContent = s2.title;
    dom.s2Story.textContent = s2.story;
    dom.s2ContinueBtn.textContent = s2.continueButtonText;

    // Station 3
    const s3 = CASE_DATA.stations.station3;
    dom.s3Title.textContent = s3.title;
    dom.s3Story.textContent = s3.story;
    dom.s3AudioToggleLabel.textContent = s3.reopenAudioLabel;
    dom.s3PlaceholderText.textContent = s3.placeholderText;
  }

  function renderView() {
    // Alle Views ausblenden
    Object.values(dom.views).forEach((view) => {
      view.hidden = true;
    });

    if (!state.authenticated) {
      dom.stepper.hidden = true;
      dom.views.login.hidden = false;
      audioController.mountInto(dom.audioParking);
      return;
    }

    // Stepper aktualisieren
    dom.stepper.hidden = false;
    dom.stepButtons.forEach((btn) => {
      const step = Number(btn.dataset.step);
      btn.disabled = step > state.unlockedStep;
      btn.classList.toggle("is-active", step === state.currentStep);
      btn.classList.toggle("is-solved", Boolean(state.solved[`station${step}`]));
    });

    if (state.currentStep === 1) {
      dom.views.station1.hidden = false;
      dom.s1SolvedBanner.hidden = !state.solved.station1;
      dom.s1Form.hidden = state.solved.station1;
      renderHintSystem("station1", dom.s1Hints);
    } else if (state.currentStep === 2) {
      dom.views.station2.hidden = false;
      audioController.mountInto(dom.s2AudioMount);
      renderHintSystem("station2", dom.s2Hints);
    } else if (state.currentStep === 3) {
      dom.views.station3.hidden = false;
      audioController.mountInto(dom.s3AudioMount);
      renderHintSystem("station3", dom.s3Hints);
    }
  }

  function goToStep(step) {
    if (step > state.unlockedStep) return;
    state.currentStep = step;
    saveState();
    renderView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================
  // EVENT-LISTENER
  // =========================================================

  function bindEvents() {
    // Login-Prüfung mit zentralem normalizeCode()
    dom.loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (isCodeAccepted(dom.loginInput.value, CASE_DATA.login.acceptedCodes)) {
        clearInputError(dom.loginInput, dom.loginFeedback);
        state.authenticated = true;
        saveState();
        renderView();
      } else {
        triggerInputError(
          dom.loginInput,
          dom.loginFeedback,
          CASE_DATA.login.errorMessage
        );
      }
    });

    dom.loginInput.addEventListener("input", () => {
      clearInputError(dom.loginInput, dom.loginFeedback);
    });

    // Station 1: Tolerante Code-Prüfung
    dom.s1Form.addEventListener("submit", (event) => {
      event.preventDefault();
      const s1 = CASE_DATA.stations.station1;

      if (isCodeAccepted(dom.s1Input.value, s1.acceptedCodes)) {
        clearInputError(dom.s1Input, dom.s1Feedback);
        state.solved.station1 = true;
        state.unlockedStep = Math.max(state.unlockedStep, 2);
        state.currentStep = 2;
        saveState();
        renderView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const msg = s1.errorMessages[wrongAttemptCounter % s1.errorMessages.length];
        wrongAttemptCounter += 1;
        triggerInputError(dom.s1Input, dom.s1Feedback, msg);
      }
    });

    dom.s1Input.addEventListener("input", () => {
      clearInputError(dom.s1Input, dom.s1Feedback);
    });

    dom.s1GotoS2Btn.addEventListener("click", () => goToStep(2));

    // Station 2 -> Station 3 (Paris-Karte)
    dom.s2ContinueBtn.addEventListener("click", () => {
      state.solved.station2 = true;
      state.unlockedStep = Math.max(state.unlockedStep, 3);
      state.currentStep = 3;
      // Auf Station 3 zunächst zugeklappt starten, jederzeit wieder aufklappbar
      dom.s3AudioToggle.setAttribute("aria-expanded", "false");
      dom.s3AudioDrawer.hidden = true;
      saveState();
      renderView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Station 3: Aufklappbarer Anrufbeantworter
    dom.s3AudioToggle.addEventListener("click", () => {
      const isExpanded = dom.s3AudioToggle.getAttribute("aria-expanded") === "true";
      dom.s3AudioToggle.setAttribute("aria-expanded", String(!isExpanded));
      dom.s3AudioDrawer.hidden = isExpanded;
    });

    // Stepper-Navigation
    dom.stepButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const step = Number(btn.dataset.step);
        goToStep(step);
      });
    });

    // Spielstand zurücksetzen (hilfreich beim Testen)
    dom.resetBtn.addEventListener("click", () => {
      if (!window.confirm("Aktuellen Ermittlungsstand wirklich zurücksetzen?")) {
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      state = structuredCloneFallback(DEFAULT_STATE);
      audioController.stopAndReset();
      dom.loginInput.value = "";
      dom.s1Input.value = "";
      clearInputError(dom.loginInput, dom.loginFeedback);
      clearInputError(dom.s1Input, dom.s1Feedback);
      renderView();
    });
  }

  // =========================================================
  // INITIALISIERUNG
  // =========================================================

  populateStaticContent();
  audioController.init();
  bindEvents();
  renderView();
})();