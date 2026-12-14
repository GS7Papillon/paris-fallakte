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
        unlockedStep: Math.max(1, Math.min(4, Number(parsed.unlockedStep) || 1)),
        currentStep: Math.max(1, Math.min(4, Number(parsed.currentStep) || 1)),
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
    finaleGallery: document.getElementById("finale-gallery"),
    caseSubtitle: document.getElementById("case-subtitle"),
    caseBadge: document.getElementById("case-number-badge"),

    stepper: document.getElementById("stepper"),
    stepButtons: Array.from(document.querySelectorAll(".step-btn")),

    views: {
      login: document.getElementById("view-login"),
      station1: document.getElementById("view-station1"),
      station2: document.getElementById("view-station2"),
      station3: document.getElementById("view-station3"),
      finale: document.getElementById("view-finale"),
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
    s3MapEl: document.getElementById("paris-map"),
    s3MapCoords: document.getElementById("s3-map-coords"),
    s3MapResetBtn: document.getElementById("s3-map-reset-btn"),
    s3MapInstruction: document.getElementById("s3-map-instruction"),
    s3MapFeedback: document.getElementById("s3-map-feedback"),
    s3SolvedBanner: document.getElementById("s3-solved-banner"),
    s3SolvedText: document.getElementById("s3-solved-text"),
    s3GotoFinaleBtn: document.getElementById("s3-goto-finale-btn"),
    s3CheckPinBtn: document.getElementById("s3-check-pin-btn"),

    // Finale
    finaleStatusBadge: document.getElementById("finale-status-badge"),
    finaleTitle: document.getElementById("finale-title"),
    finaleMessages: document.getElementById("finale-messages"),
    finaleHotelName: document.getElementById("finale-hotel-name"),
    finaleHotelDates: document.getElementById("finale-hotel-dates"),
    finaleHotelDistrict: document.getElementById("finale-hotel-district"),
    finaleHotelAddress: document.getElementById("finale-hotel-address"),
    finaleMapLink: document.getElementById("finale-map-link"),
    finaleHotelNote: document.getElementById("finale-hotel-note"),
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
  // 4. INTERAKTIVE PARIS-KARTE & ZIELPRÜFUNG (STATION 3)
  // =========================================================

  const mapController = (() => {
    const cfg = CASE_DATA.stations.station3.map;
    let map = null;
    let guessMarker = null;
    let targetMarker = null;
    let targetCircle = null;
    let selectedLatLng = null;

    function createPinIcon(variant) {
      return L.divIcon({
        className: "",
        html: `<div class="detective-pin detective-pin-${variant}"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
      });
    }

    function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
      const toRad = (deg) => (deg * Math.PI) / 180;
      const R = 6371000;
      const dLat = toRad(lat2 - lat1);
      const dLng = toRad(lng2 - lng1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function getCardinalDirection(fromLat, fromLng, toLat, toLng) {
      const dLat = toLat - fromLat;
      const dLng = (toLng - fromLng) * Math.cos((fromLat * Math.PI) / 180);
      const angle = ((Math.atan2(dLng, dLat) * 180) / Math.PI + 360) % 360;
      const directions = [
        "Norden",
        "Nordosten",
        "Osten",
        "Südosten",
        "Süden",
        "Südwesten",
        "Westen",
        "Nordwesten",
      ];
      return directions[Math.round(angle / 45) % 8];
    }

    function setMapFeedback(temp, text) {
      dom.s3MapFeedback.dataset.temp = temp;
      dom.s3MapFeedback.textContent = text;
      dom.s3MapFeedback.hidden = false;
    }

    function clearMapFeedback() {
      dom.s3MapFeedback.hidden = true;
      dom.s3MapFeedback.textContent = "";
      delete dom.s3MapFeedback.dataset.temp;
    }

    function updateCoordsLabel(latLng) {
      if (!latLng) {
        dom.s3MapCoords.textContent = "Keine Markierung gesetzt";
        return;
      }
      dom.s3MapCoords.textContent = `${latLng.lat.toFixed(4)}° N, ${latLng.lng.toFixed(4)}° E`;
    }

    function placeGuessPin(latLng) {
      if (!map || state.solved.station3) return;
      selectedLatLng = { lat: latLng.lat, lng: latLng.lng };

      if (!guessMarker) {
        guessMarker = L.marker([latLng.lat, latLng.lng], {
          icon: createPinIcon("guess"),
        }).addTo(map);
      } else {
        guessMarker.setLatLng([latLng.lat, latLng.lng]);
      }

      updateCoordsLabel(selectedLatLng);
      clearMapFeedback();
      dom.s3CheckPinBtn.disabled = false;
    }

    function showTargetOnMap() {
      if (!map) return;

      if (guessMarker) {
        map.removeLayer(guessMarker);
        guessMarker = null;
      }

      const { lat, lng, label, radiusMeters } = cfg.target;

      if (!targetCircle) {
        targetCircle = L.circle([lat, lng], {
          radius: radiusMeters,
          color: "#34b37a",
          fillColor: "#34b37a",
          fillOpacity: 0.16,
          weight: 2,
          dashArray: "6 6",
        }).addTo(map);
      }

      if (!targetMarker) {
        targetMarker = L.marker([lat, lng], {
          icon: createPinIcon("target"),
        })
          .addTo(map)
          .bindPopup(`<strong>${label}</strong><br>5. Arrondissement · Quartier Latin`);
      }

      updateCoordsLabel({ lat, lng });
      map.setView([lat, lng], 16, { animate: true });
      targetMarker.openPopup();
    }

    function ensureInitialized() {
      if (typeof L === "undefined") {
        setMapFeedback(
          "error",
          "Die Karte konnte nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu."
        );
        dom.s3CheckPinBtn.disabled = true;
        return;
      }

      if (!map) {
        map = L.map(dom.s3MapEl, {
          center: cfg.initialCenter,
          zoom: cfg.initialZoom,
          minZoom: 11,
          maxZoom: 18,
          zoomControl: true,
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        }).addTo(map);

        map.on("click", (event) => {
          placeGuessPin(event.latlng);
        });
      }

      setTimeout(() => {
        if (!map) return;
        map.invalidateSize();
        if (state.solved.station3) {
          showTargetOnMap();
        }
      }, 120);
    }

    function checkCurrentPin() {
      if (!selectedLatLng || state.solved.station3) return;

      const { lat, lng, radiusMeters } = cfg.target;
      const distance = haversineDistanceMeters(
        selectedLatLng.lat,
        selectedLatLng.lng,
        lat,
        lng
      );

      if (distance <= radiusMeters) {
        clearMapFeedback();
        state.solved.station3 = true;
        state.unlockedStep = Math.max(state.unlockedStep, 4);
        saveState();
        renderView();
        return;
      }

      const direction = getCardinalDirection(
        selectedLatLng.lat,
        selectedLatLng.lng,
        lat,
        lng
      );

      if (distance <= cfg.feedback.hotMaxMeters) {
        setMapFeedback(
          "hot",
          cfg.feedback.hotMessage.replace("{direction}", direction)
        );
      } else if (distance <= cfg.feedback.warmMaxMeters) {
        setMapFeedback(
          "warm",
          cfg.feedback.warmMessage.replace("{direction}", direction)
        );
      } else {
        setMapFeedback(
          "cold",
          cfg.feedback.coldMessage.replace("{direction}", direction)
        );
      }
    }

    function resetView() {
      if (!map) return;
      map.setView(cfg.initialCenter, cfg.initialZoom, { animate: true });
    }

    function resetProgress() {
      selectedLatLng = null;
      if (map) {
        if (guessMarker) {
          map.removeLayer(guessMarker);
          guessMarker = null;
        }
        if (targetMarker) {
          map.removeLayer(targetMarker);
          targetMarker = null;
        }
        if (targetCircle) {
          map.removeLayer(targetCircle);
          targetCircle = null;
        }
        map.setView(cfg.initialCenter, cfg.initialZoom);
      }
      updateCoordsLabel(null);
      clearMapFeedback();
      dom.s3CheckPinBtn.disabled = true;
      dom.s3CheckPinBtn.hidden = false;
      dom.s3SolvedBanner.hidden = true;
    }

    return { ensureInitialized, checkCurrentPin, resetView, resetProgress };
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
    dom.stepButtons[3].textContent = CASE_DATA.finale.navLabel;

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
    dom.s3MapInstruction.textContent = s3.mapInstruction;
    dom.s3CheckPinBtn.textContent = s3.checkButtonText;
    dom.s3SolvedText.textContent = s3.solvedMessage;
    dom.s3GotoFinaleBtn.textContent = s3.gotoFinaleButtonText;

    // Finale befüllen
    const fin = CASE_DATA.finale;
    dom.finaleStatusBadge.textContent = fin.statusBadge;
    dom.finaleTitle.textContent = fin.title;
    dom.finaleHotelName.textContent = fin.hotel.name;
    dom.finaleHotelDates.textContent = fin.hotel.dates;
    dom.finaleHotelDistrict.textContent = fin.hotel.district;
    dom.finaleHotelAddress.textContent = fin.hotel.address;
    dom.finaleMapLink.href = fin.hotel.mapsUrl;
    dom.finaleHotelNote.textContent = fin.hotel.note;
    dom.finaleHotelNote.hidden = !fin.hotel.note;

    // Hotel-Beweisfotos rendern (fehlende Dateien werden sauber ausgeblendet)
    if (dom.finaleGallery) {
      dom.finaleGallery.innerHTML = "";
      const photos = Array.isArray(fin.hotel.photos) ? fin.hotel.photos : [];
      if (photos.length > 0) {
        dom.finaleGallery.hidden = false;
        photos.forEach((photo) => {
          const figure = document.createElement("figure");
          figure.className = "gallery-card";

          const img = document.createElement("img");
          img.src = photo.src;
          img.alt = photo.caption || fin.hotel.name;
          img.loading = "lazy";
          img.addEventListener("error", () => {
            figure.remove();
            if (dom.finaleGallery.children.length === 0) {
              dom.finaleGallery.hidden = true;
            }
          });

          figure.appendChild(img);

          if (photo.caption) {
            const caption = document.createElement("figcaption");
            caption.textContent = photo.caption;
            figure.appendChild(caption);
          }

          dom.finaleGallery.appendChild(figure);
        });
      } else {
        dom.finaleGallery.hidden = true;
      }
    }

    dom.finaleMessages.innerHTML = "";
    fin.messages.forEach((entry) => {
      const box = document.createElement("div");
      box.className = `finale-quote finale-quote-${entry.role}`;

      const speaker = document.createElement("div");
      speaker.className = "finale-speaker";
      speaker.textContent = entry.speaker;

      const text = document.createElement("p");
      text.textContent = entry.text;

      box.appendChild(speaker);
      box.appendChild(text);
      dom.finaleMessages.appendChild(box);
    });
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
      dom.s3SolvedBanner.hidden = !state.solved.station3;
      dom.s3CheckPinBtn.hidden = state.solved.station3;
      renderHintSystem("station3", dom.s3Hints);
      mapController.ensureInitialized();
    } else if (state.currentStep === 4) {
      dom.views.finale.hidden = false;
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
    // Station 3: Karten-Buttons
    dom.s3MapResetBtn.addEventListener("click", () => {
      mapController.resetView();
    });

    dom.s3CheckPinBtn.addEventListener("click", () => {
      mapController.checkCurrentPin();
    });

    dom.s3GotoFinaleBtn.addEventListener("click", () => {
      goToStep(4);
      launchConfetti();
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
      mapController.resetProgress();
      mapController.resetProgress();
      dom.loginInput.value = "";
      dom.s1Input.value = "";
      clearInputError(dom.loginInput, dom.loginFeedback);
      clearInputError(dom.s1Input, dom.s1Feedback);
      renderView();
    });
  }
function launchConfetti() {
    const colors = ["#f2ede2", "#3b82f6", "#e04f4f", "#e2a74a", "#34b37a"];
    const layer = document.createElement("div");
    layer.className = "confetti-layer";

    for (let i = 0; i < 36; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.setProperty("--dur", `${1.8 + Math.random() * 1.1}s`);
      piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
      piece.style.setProperty("--rot", `${360 + Math.random() * 540}deg`);
      layer.appendChild(piece);
    }

    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 3200);
  }
  // =========================================================
  // INITIALISIERUNG
  // =========================================================

  populateStaticContent();
  audioController.init();
  bindEvents();
  renderView();
})();