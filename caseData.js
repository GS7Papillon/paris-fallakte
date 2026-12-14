const CASE_DATA = {
meta: {
    title: "Die drei ??? – Akte Paris",
    subtitle: "Sonderermittlung · Vertraulich",
    caseNumber: "AKTE PARIS · ???",
  },

  login: {
    title: "Zugang zur Fallakte",
    intro:
      "Willkommen in der digitalen Zentrale. Gib den persönlichen Zugangscode aus dem Eil-Nachtrag ein, um die verschlüsselten Ermittlungsunterlagen zu öffnen.",
    placeholder: "Zugangscode aus dem Brief eingeben …",
    buttonText: "Fallakte öffnen",
    acceptedCodes: ["moreau1604"],
    errorMessage:
      "Kein Treffer im Archiv. Prüfe den Zugangscode im Brief noch einmal genau.",
  },
stations: {
  station1: {
      id: "station1",
      step: 1,
      navLabel: "1. Versteck",
      title: "Station 1: Das Wohnungs-Versteck",
      story:
        "Peter Shaw: „Puh, gut, dass du da bist! Ganz ehrlich: Mir läuft es immer noch eiskalt den Rücken runter, wenn ich an Madame Moreaus Salon und diese eigenmächtig umgehängten Gemälde denke. Justus meint natürlich, wir sollten den Spieß einfach umdrehen – und hat vorab ein kleines Beweisstück direkt in euren vier Wänden deponieren lassen. Such nach einem Kunstwerk an der Wand, das jeden übermüdeten Detektiv sofort wach macht – dort, wo der Duft von frischem Kaffee nie weit ist. Schau mal dahinter und tipp das Codewort hier ein!“",
      inputLabel: "Freischaltcode vom Beweisstück",
      inputPlaceholder: "Codewort vom Beweisstück eingeben …",
      submitText: "Spur prüfen",
      acceptedCodes: ["koffein05", "koffein5"],
      errorMessages: [
        "Fehlanzeige, Kollege – diese Spur führt ins Leere. Prüfe den Zettel aus dem Versteck noch einmal.",
        "Negativ. Justus schüttelt den Kopf – stimmt die Schreibweise oder hast du etwas übersehen?",
        "Das passt nicht zur Akte. Schau dir das Beweisstück noch einmal genau an.",
      ],
      solvedMessage:
        "Spur bestätigt! Der Code stimmt – das abgefangene Tonband aus Station 2 ist freigeschaltet.",
      hints: {
        bob: "Denk an die Gemälde in Madame Moreaus Salon – auch in eurer Wohnung hängt das Ziel an der Wand. Diesmal führt die Spur allerdings in den Raum, in dem morgens die Tassen klappern und schwarzes Gold gebrüht wird.",
        justus:
          "Meine Deduktion lässt keinen Zweifel: Geh direkt in die Küche und sieh dir das Bild mit dem Espresso genauer an. Direkt hinter dem Rahmen findest du den Zettel mit dem Code.",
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
        bob: "Achte beim Zuhören vor allem auf das genannte Arrondissement, das Viertel an der Seine und die drei bekannten Fixpunkte.",
        justus:
          "Notiere dir: 5. Arrondissement (Quartier Latin), ganz nah an der Seine, im Schatten von Notre-Dame, Richtung Panthéon und nur wenige Schritte vom Square René Viviani entfernt.",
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
        bob: "Such dir auf der Paris-Karte zuerst das 5. Arrondissement auf der Südseite der Seine – das Quartier Latin. Ziehe in Gedanken ein kleines Dreieck zwischen dem Panthéon im Süden, der Kathedrale Notre-Dame auf der Insel und dem grünen Square René Viviani direkt am Südufer.",
        justus:
          "Zoome ganz nah an das südliche Seine-Ufer direkt gegenüber von Notre-Dame heran. Direkt östlich neben dem kleinen Park Square René Viviani liegt dein gesuchtes Einsatzquartier – setze dort deine Markierung.",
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
      note: "Frohe Weihnachten – dein Einsatz in Paris kann kommen!",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Hotel+les+Degres+de+Notre+Dame+Paris",
      photos: [
        {
          src: "./assets/images/hotel-1.jpg",
          caption: "Einsatzquartier · Fassade im Quartier Latin",
        },
        {
          src: "./assets/images/hotel-2.jpg",
          caption: "Zimmer-Check · Kein Spuk, nur Pariser Charme",
        },
        {
          src: "./assets/images/hotel-3.jpg",
          caption: "Umgebung · Nur wenige Schritte bis Notre-Dame",
        },
      ],
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Hotel+les+Degres+de+Notre+Dame+Paris",
    },
  },
};