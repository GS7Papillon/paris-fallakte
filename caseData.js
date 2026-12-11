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
      mapInstruction:
        "Tippe auf die Karte, um eine Markierung zu setzen. Danach auf „Standort prüfen“ tippen.",
      checkButtonText: "Standort prüfen",
      solvedMessage:
        "Volltreffer! Du hast das geheime Einsatzquartier im Quartier Latin aufgespürt.",
      gotoFinaleButtonText: "Einsatzquartier enthüllen →",
      map: {
        initialCenter: [48.8566, 2.3522],
        initialZoom: 12,
        target: {
          lat: 48.8509,
          lng: 2.3509,
          label: "Hôtel les Degrés de Notre Dame",
          radiusMeters: 380,
        },
        feedback: {
          hotMaxMeters: 900,
          warmMaxMeters: 2400,
          hotMessage:
            "Ganz heiß! Du bist schon im richtigen Viertel. Verschiebe deine Markierung noch etwas weiter Richtung {direction}.",
          warmMessage:
            "Wärmer – du näherst dich dem gesuchten Sektor. Suche noch ein Stück weiter Richtung {direction}.",
          coldMessage:
            "Kalt – das ist noch das falsche Viertel. Hör dir das Tonband notfalls erneut an und suche weiter Richtung {direction}.",
        },
      },
      hints: {
        bob: "Vergleiche deine Notizen aus dem Anrufbeantworter mit den Brücken rund um die Île de la Cité.",
        justus:
          "Konzentriere dich direkt auf das Ufer gegenüber von Notre-Dame – dort liegt die gesuchte Adresse nur wenige Schritte vom Quai entfernt.",
      },
    },
  },

  finale: {
   
    step: 4,
    navLabel: "4. Finale",
    statusBadge: "STATUS: EINSATZQUARTIER BESTÄTIGT",
    title: "Einsatzquartier entschlüsselt!",
    messages: [
      {
        speaker: "Justus Jonas",
        role: "justus",
        text: "Brillant kombiniert! Genau dort befindet sich dein geheimes Einsatzquartier im Herzen des Quartier Latin. Selbst das schlaueste Phantom hätte diese Verschlüsselung nicht schneller knacken können.",
      },
      {
        speaker: "Peter Shaw",
        role: "peter",
        text: "Puh, mir fällt ein riesiger Stein vom Herzen! Ich habe gerade in die Unterlagen geschaut: Zum Glück musst du nicht in Madame Moreaus unheimlichem Salon übernachten, sondern in einem richtig gemütlichen Pariser Hotel – ganz ohne umgehängte Gemälde und Geisterstunde.",
      },
      {
        speaker: "Bob Andrews",
        role: "bob",
        text: "Die Lage ist strategisch unschlagbar: Direkt vor der Tür warten die Seine, das Quartier Latin und unzählige kleine Cafés für eure Stärkung zwischen den Ermittlungen.",
      },
      {
        speaker: "Die drei ???",
        role: "all",
        text: "Deine Buchung vom 16. bis 18. April 2027 steht fest. Mach dich bereit für das Hôtel les Degrés de Notre Dame – frohe Weihnachten und schon jetzt eine unvergessliche Reise nach Paris!",
      },
    ],
    hotel: {
      name: "Hôtel les Degrés de Notre Dame",
      dates: "16. – 18. April 2027",
      district: "5. Arrondissement · Quartier Latin",
      address: "10 Rue des Grands Degrés, 75005 Paris",
      note: "Platzhalter für Slot 4: Hier folgen später eure Hotel-Fotos.",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Hotel+les+Degres+de+Notre+Dame+Paris",
    },
  },
};