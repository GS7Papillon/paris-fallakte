const CASE_DATA = {
  meta: {
    title: "Die drei ??? – Akte Paris",
    subtitle: "Sonderermittlung · Vertraulich",
    caseNumber: "AKTE #1604",
  },

  login: {
    title: "Zugang zur Fallakte",
    intro:
      "Willkommen im Hauptquartier. Gib die Akten-Nummer ein, um die versiegelten Ermittlungsunterlagen zu öffnen.",
    placeholder: "z. B. 1604 oder AKTE-1604",
    buttonText: "Fallakte öffnen",
    // Wird ebenfalls über normalizeCode() geprüft
    acceptedCodes: ["1604", "akte1604", "paris"],
    errorMessage:
      "Kein Treffer im Archiv. Prüfe die Akten-Nummer auf dem Umschlag noch einmal.",
  },

  stations: {
    station1: {
      id: "station1",
      step: 1,
      navLabel: "1. Versteck",
      title: "Station 1: Das physische Versteck",
      story:
        "Unser Auftraggeber hat eine erste Spur direkt in der Wohnung hinterlassen. Suche das Versteck und gib das gesuchte Lösungswort ein, um das sichergestellte Tonband freizuschalten.",
      inputLabel: "Lösungswort aus dem Versteck",
      inputPlaceholder: "Code oder Lösungswort eingeben …",
      submitText: "Spur prüfen",
      // Umlaute, Groß-/Kleinschreibung, Leerzeichen und Bindestriche werden tolerant geprüft
      acceptedCodes: ["gemaelde", "gemälde"],
      errorMessages: [
        "Fehlanzeige, Kollege – diese Spur führt ins Leere. Prüfe den Fund noch einmal.",
        "Negativ. Justus schüttelt den Kopf – stimmt die Schreibweise oder hast du etwas übersehen?",
        "Das passt nicht zur Akte. Schau dir das Versteck noch einmal genau an.",
      ],
      solvedMessage:
        "Spur bestätigt! Der Code stimmt – das beschlagnahmte Tonband aus Station 2 liegt bereit.",
      hints: {
        bob: "Recherchiere dort, wo man sonst nur hinschaut, aber selten dahinter – besonders im Wohnbereich auf Augenhöhe.",
        justus:
          "Ein klassischer Fall von Betriebsblindheit: Schau direkt hinter das große Gemälde an der Wand. Dort findest du das gesuchte Wort.",
      },
    },

    station2: {
      id: "station2",
      step: 2,
      navLabel: "2. Tonband",
      title: "Station 2: Nachricht auf dem Anrufbeantworter",
      story:
        "Auf dem Anrufbeantworter der Zentrale ging eine verschlüsselte Sprachnachricht aus Frankreich ein. Hör genau hin und notiere dir alle Orts- und Zeitangaben für die Karte.",
      audio: {
      src: "./assets/audio/anrufbeantworter.mp3",
      tapeLabel: "TAPE-02 · ANRUFBEANTWORTER",
      subLabel: "Eingang: 21:47 Uhr · Paris",
      missingError:
        "Tonband konnte nicht geladen werden. Prüfe, ob die Datei unter „./assets/audio/anrufbeantworter.mp3“ vorhanden ist.",
      playbackError:
        "Die Wiedergabe wurde vom Browser blockiert. Tippe erneut auf Play, um das Band zu starten.",
},
      continueButtonText: "Hinweise notiert – weiter zur Paris-Karte",
      hints: {
        bob: "Achte beim Zuhören nicht nur auf die bekannten Sehenswürdigkeiten, sondern vor allem auf Himmelsrichtungen und Flussufer.",
        justus:
          "Notiere dir das Viertel südlich der Seine (5. Arrondissement) sowie die Nähe zu einer weltberühmten Kathedrale – das grenzt das Zielgebiet auf wenige Straßen ein.",
      },
    },

    station3: {
      id: "station3",
      step: 3,
      navLabel: "3. Paris-Karte",
      title: "Station 3: Ermittlung auf der Paris-Karte",
      story:
        "Kombiniere die Hinweise aus der Sprachnachricht mit der Karte von Paris, um den genauen Treffpunkt ausfindig zu machen.",
      reopenAudioLabel: "Anrufbeantworter erneut anhören",
      placeholderText:
        "Platzhalter für Slot 3: Hier folgt die interaktive Paris-Karte inkl. Koordinaten- und Zielprüfung.",
      hints: {
        bob: "Vergleiche deine Notizen aus dem Anrufbeantworter mit den Brücken rund um die Île de la Cité.",
        justus:
          "Konzentriere dich direkt auf das Ufer gegenüber von Notre-Dame – dort liegt die gesuchte Adresse nur wenige Schritte vom Quai entfernt.",
      },
    },
  },
};