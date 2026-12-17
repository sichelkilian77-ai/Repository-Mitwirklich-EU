import type { Listing, PlatformState } from "../types";

const today = new Date();
const day = (offset: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export const demoListings: Listing[] = [
  {
    id: "demo-1",
    title: "Jugendfußballtrainer gesucht",
    description: "Unser Verein sucht Unterstützung für das Training der E- und D-Jugend. Du planst gemeinsam mit dem Trainerteam abwechslungsreiche Übungen und bist eine verlässliche Ansprechperson für die Kinder. Vorerfahrung ist willkommen, aber kein Muss – wir arbeiten dich ein.",
    category: "Sport",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1200&q=85",
    commitment: "2–3 Stunden pro Woche",
    periodStart: day(7),
    periodEnd: day(180),
    skills: ["Fußball", "Teamarbeit", "Kinder und Jugendliche"],
    requirements: "Freude am Sport und ein respektvoller Umgang. Für Minderjährige gelten die Schutz- und Begleitregeln des Vereins.",
    slots: 2,
    providerId: "demo-provider-1",
    providerName: "SV West Stuttgart",
    createdAt: day(-1),
    status: "active",
    demo: true,
    views: 126
  },
  {
    id: "demo-2",
    title: "Gemeinsam Bäume pflanzen",
    description: "Die lokale Initiative begrünt eine Fläche am Stadtrand. Gesucht werden helfende Hände zum Pflanzen, Gießen und für die Verpflegung. Werkzeug und Einführung stellen wir bereit.",
    category: "Umwelt & Nachhaltigkeit",
    city: "Ludwigsburg",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, ca. 4 Stunden",
    periodStart: day(12),
    periodEnd: day(12),
    skills: ["Umweltschutz", "Praktisches Arbeiten", "Teamarbeit"],
    requirements: "Wetterfeste Kleidung und festes Schuhwerk.",
    slots: 12,
    providerId: "demo-provider-2",
    providerName: "Grünraum Ludwigsburg",
    createdAt: day(-2),
    status: "active",
    demo: true,
    views: 92
  },
  {
    id: "demo-3",
    title: "Lernbegleitung für Grundschulkinder",
    description: "Wir unterstützen Kinder beim Lesen, Rechnen und Lernen. Du begleitest ein Kind regelmäßig und stärkst Selbstvertrauen und Freude am Lernen. Materialien und Austausch im Team sind vorhanden.",
    category: "Bildung & Nachhilfe",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85",
    commitment: "1–2 Stunden pro Woche",
    periodStart: day(14),
    periodEnd: day(120),
    skills: ["Nachhilfe", "Geduld", "Bildung"],
    requirements: "Zuverlässigkeit und Freude daran, Wissen verständlich zu vermitteln. Ein erweitertes Führungszeugnis kann je nach Einsatz erforderlich sein.",
    slots: 4,
    providerId: "demo-provider-3",
    providerName: "Lernbrücke Stuttgart",
    createdAt: day(-3),
    status: "active",
    demo: true,
    views: 214
  },
  {
    id: "demo-4",
    title: "Zeit im Tierheim schenken",
    description: "Unser Team freut sich über Unterstützung bei der Beschäftigung der Tiere, beim Vorbereiten von Futter und bei kleinen Aufgaben im Alltag. Die ersten Einsätze finden begleitet statt.",
    category: "Tiere",
    city: "Esslingen",
    image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche",
    periodStart: day(5),
    periodEnd: day(150),
    skills: ["Tierschutz", "Verantwortung", "Teamarbeit"],
    requirements: "Tierfreundlichkeit, Zuverlässigkeit und Teilnahme an einer Einweisung.",
    slots: 3,
    providerId: "demo-provider-4",
    providerName: "Tierheim Esslingen",
    createdAt: day(-4),
    status: "active",
    demo: true,
    views: 173
  },
  {
    id: "demo-5",
    title: "Helferteam für das Stadtteilfest",
    description: "Für unser Stadtteilfest suchen wir Menschen für den Auf- und Abbau, die Infotheke und die Kinderstation. Du kannst eine Schicht übernehmen oder den ganzen Tag dabei sein.",
    category: "Kultur & Veranstaltungen",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, 3–5 Stunden",
    periodStart: day(21),
    periodEnd: day(21),
    skills: ["Veranstaltungen", "Organisation", "Kommunikation"],
    requirements: "Freundliches Auftreten und kurze Einweisung vor Ort.",
    slots: 15,
    providerId: "demo-provider-5",
    providerName: "Stadtteilforum Mitte",
    createdAt: day(-1),
    status: "active",
    demo: true,
    views: 83
  },
  {
    id: "demo-6",
    title: "Begleitung beim Spaziergang",
    description: "Eine Nachbarschaftsinitiative vermittelt gemeinsame Spaziergänge und kleine Erledigungen für ältere Menschen. Die Treffen werden vorab abgestimmt und durch die Initiative begleitet.",
    category: "Nachbarschaftshilfe",
    city: "Fellbach",
    image: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1200&q=85",
    commitment: "1 Stunde pro Woche",
    periodStart: day(10),
    periodEnd: day(90),
    skills: ["Zuhören", "Nachbarschaft", "Zuverlässigkeit"],
    requirements: "Verbindlichkeit, respektvoller Umgang und Teilnahme am Kennenlerntermin. Keine privaten Geld- oder Kontozugänge.",
    slots: 2,
    providerId: "demo-provider-6",
    providerName: "Miteinander Fellbach",
    createdAt: day(-5),
    status: "active",
    demo: true,
    views: 68
  },
  {
    id: "demo-7",
    title: "Unterstützung beim Basketballtraining",
    description: "Wir suchen eine Assistenz für unsere U14. Du hilfst beim Aufwärmen, bei Stationen und bei der Betreuung der Gruppe. Das Trainerteam begleitet dich.",
    category: "Sport",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche",
    periodStart: day(9),
    periodEnd: day(160),
    skills: ["Basketball", "Sport", "Kinder und Jugendliche"],
    requirements: "Sportinteresse und Teamfähigkeit. Keine Trainerlizenz notwendig.",
    slots: 1,
    providerId: "demo-provider-7",
    providerName: "Basketballfreunde Stuttgart",
    createdAt: day(-6),
    status: "active",
    demo: true,
    views: 105
  },
  {
    id: "demo-8",
    title: "Hilfe bei der Lebensmittelausgabe",
    description: "Wir sortieren Lebensmittelspenden und geben sie an Menschen aus, die Unterstützung benötigen. Gesucht werden helfende Personen für Vorbereitung, Ausgabe und Aufräumen.",
    category: "Soziales",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85",
    commitment: "2–3 Stunden pro Woche",
    periodStart: day(6),
    periodEnd: day(130),
    skills: ["Soziales Engagement", "Organisation", "Teamarbeit"],
    requirements: "Zuverlässigkeit und wertschätzender Umgang. Einweisung vor dem ersten Einsatz.",
    slots: 5,
    providerId: "demo-provider-8",
    providerName: "Tafel-Team Stuttgart",
    createdAt: day(-2),
    status: "active",
    demo: true,
    views: 142
  },
  {
    id: "demo-9",
    title: "Repair-Café: Dinge gemeinsam reparieren",
    description: "Hilf Besucherinnen und Besuchern dabei, kleine Alltagsgegenstände zu prüfen und gemeinsam nach einer Reparaturmöglichkeit zu suchen. Das Team erklärt Werkzeuge und begleitet alle Arbeitsschritte.",
    category: "Umwelt & Nachhaltigkeit",
    city: "Esslingen",
    image: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche",
    periodStart: day(10),
    periodEnd: day(180),
    skills: ["Reparatur", "Handwerk", "Teamarbeit", "Upcycling"],
    requirements: "Grundkenntnisse sind hilfreich, aber keine Voraussetzung. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 4,
    providerId: "demo-provider-9",
    providerName: "Demo-Projekt Repair-Café Esslingen",
    createdAt: day(-1),
    status: "active",
    demo: true,
    views: 54
  },
  {
    id: "demo-10",
    title: "Sprachcafé für neue Nachbarinnen und Nachbarn",
    description: "In kleinen Gesprächsrunden übst du mit Menschen aus unterschiedlichen Ländern Deutsch. Es geht um Alltagssprache, Orientierung und einen freundlichen Austausch auf Augenhöhe.",
    category: "Soziales",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche",
    periodStart: day(8),
    periodEnd: day(150),
    skills: ["Sprachförderung", "Fremdsprachen", "Kommunikation", "Interkulturelle Kompetenz"],
    requirements: "Offenheit und Zuverlässigkeit. Du musst keine professionelle Lehrkraft sein. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 6,
    providerId: "demo-provider-10",
    providerName: "Demo-Projekt Sprachbrücke Stuttgart",
    createdAt: day(-1),
    status: "active",
    demo: true,
    views: 61
  },
  {
    id: "demo-11",
    title: "Digitale Sprechstunde für ältere Menschen",
    description: "Erkläre grundlegende Funktionen von Smartphone, E-Mail und Videotelefonie. Du gehst in Ruhe auf Fragen ein und hilfst den Teilnehmenden, digitale Angebote selbstständig zu nutzen.",
    category: "Nachbarschaftshilfe",
    city: "Fellbach",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    commitment: "1–2 Stunden pro Woche",
    periodStart: day(12),
    periodEnd: day(160),
    skills: ["Digitale Unterstützung", "Geduld", "Kommunikation", "Zuhören"],
    requirements: "Sicherer Umgang mit Smartphone und Computer. Keine privaten Passwörter oder Bankdaten erfragen. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 3,
    providerId: "demo-provider-11",
    providerName: "Demo-Projekt Digital dabei Fellbach",
    createdAt: day(-2),
    status: "active",
    demo: true,
    views: 47
  },
  {
    id: "demo-12",
    title: "Lesepatenschaft in der Stadtteilbibliothek",
    description: "Lies gemeinsam mit Grundschulkindern kurze Geschichten, entdecke Bücher und unterstütze die Freude am Lesen. Die Treffen finden in den Räumen der Bibliothek und in Abstimmung mit dem Team statt.",
    category: "Bildung & Nachhilfe",
    city: "Ostfildern",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=85",
    commitment: "1 Stunde pro Woche",
    periodStart: day(14),
    periodEnd: day(170),
    skills: ["Leseförderung", "Geduld", "Pädagogik", "Kinder und Jugendliche"],
    requirements: "Zuverlässigkeit und Freude am Lesen. Für Tätigkeiten mit Kindern gelten die Schutzregeln des Trägers. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 5,
    providerId: "demo-provider-12",
    providerName: "Demo-Projekt Lesefreunde Ostfildern",
    createdAt: day(-2),
    status: "active",
    demo: true,
    views: 73
  },
  {
    id: "demo-13",
    title: "Europatag: Jugenddialog und Mitmachstand",
    description: "Unterstütze einen Mitmachstand rund um Europa, Demokratie und kulturelle Vielfalt. Du hilfst beim Aufbau, begrüßt Besucherinnen und Besucher und betreust ein kleines Quiz.",
    category: "Kultur & Veranstaltungen",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, ca. 4 Stunden",
    periodStart: day(24),
    periodEnd: day(24),
    skills: ["Demokratie & Europa", "Veranstaltungsplanung", "Kommunikation", "Organisation"],
    requirements: "Interesse an Europa und freundlicher Umgang mit Gästen. Vorkenntnisse sind nicht erforderlich. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 8,
    providerId: "demo-provider-13",
    providerName: "Demo-Projekt Europa im Dialog",
    createdAt: day(-1),
    status: "active",
    demo: true,
    views: 88
  },
  {
    id: "demo-14",
    title: "Gemeinschaftsgarten gemeinsam pflegen",
    description: "Pflanze Gemüse und Kräuter, pflege Beete und hilf dabei, einen kleinen Treffpunkt im Viertel grün zu halten. Neue Helfende bekommen eine Einführung und können regelmäßig oder gelegentlich mitmachen.",
    category: "Umwelt & Nachhaltigkeit",
    city: "Ludwigsburg",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=85",
    commitment: "2–3 Stunden pro Woche",
    periodStart: day(9),
    periodEnd: day(180),
    skills: ["Gartenpflege", "Naturschutz", "Teamarbeit", "Praktisches Arbeiten"],
    requirements: "Wetterfeste Kleidung und Freude an gemeinschaftlicher Arbeit. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 10,
    providerId: "demo-provider-14",
    providerName: "Demo-Projekt Stadtgarten Ludwigsburg",
    createdAt: day(-3),
    status: "active",
    demo: true,
    views: 66
  },
  {
    id: "demo-15",
    title: "Inklusiver Sportnachmittag: Unterstützung gesucht",
    description: "Begleite verschiedene Bewegungsstationen bei einem offenen Sportnachmittag. Du hilfst beim Erklären der Spiele, beim Material und sorgst gemeinsam mit dem Team für eine angenehme Atmosphäre.",
    category: "Sport",
    city: "Esslingen",
    image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, 3–5 Stunden",
    periodStart: day(19),
    periodEnd: day(19),
    skills: ["Inklusion", "Sporttraining", "Teamarbeit", "Kommunikation"],
    requirements: "Respektvoller Umgang und Offenheit für unterschiedliche Bedürfnisse. Die Einsatzleitung begleitet alle Stationen. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 7,
    providerId: "demo-provider-15",
    providerName: "Demo-Projekt Sport für alle",
    createdAt: day(-2),
    status: "active",
    demo: true,
    views: 59
  },
  {
    id: "demo-16",
    title: "Lebensmittel retten und Ausgabe vorbereiten",
    description: "Sortiere gerettete Lebensmittel, prüfe die Qualität nach Anleitung und bereite Kisten für die Ausgabe vor. Das Team erklärt die Abläufe und achtet auf einen respektvollen Umgang.",
    category: "Soziales",
    city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85",
    commitment: "2–3 Stunden pro Woche",
    periodStart: day(7),
    periodEnd: day(130),
    skills: ["Lebensmittelrettung", "Organisation", "Teamarbeit", "Logistik"],
    requirements: "Zuverlässigkeit und Einhaltung der Hygienehinweise. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 5,
    providerId: "demo-provider-16",
    providerName: "Demo-Projekt Teilen statt Wegwerfen",
    createdAt: day(-1),
    status: "active",
    demo: true,
    views: 91
  }

  ,
  {
    id: "demo-17", title: "Deutsch-Konversation für neu Zugewanderte",
    description: "Begleite Erwachsene beim Üben der deutschen Sprache im Alltag. Ihr sprecht in kleinen Gruppen über Alltagsthemen, Formulare und Orientierung vor Ort. Materialien und eine kurze Einführung werden gestellt.",
    category: "Soziales", city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche", periodStart: day(10), periodEnd: day(150),
    skills: ["Sprachförderung", "Kommunikation", "Interkulturelle Kompetenz"],
    requirements: "Geduld und respektvolle Kommunikation. Keine pädagogische Ausbildung erforderlich. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 4, providerId: "demo-provider-17", providerName: "Demo-Projekt Sprachbrücke Stuttgart",
    createdAt: day(-1), status: "active", demo: true, views: 42
  },
  {
    id: "demo-18", title: "Repair-Café: Dinge gemeinsam reparieren",
    description: "Hilf Besucherinnen und Besuchern dabei, kleine Alltagsgegenstände zu prüfen und einfache Reparaturen zu organisieren. Du kannst auch beim Empfang oder bei der Dokumentation unterstützen.",
    category: "Umwelt & Nachhaltigkeit", city: "Esslingen",
    image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, ca. 3 Stunden", periodStart: day(18), periodEnd: day(18),
    skills: ["Handwerk", "Reparatur", "Nachhaltigkeit", "Kommunikation"],
    requirements: "Interesse an Reparatur und Wiederverwendung. Fachkenntnisse sind für Empfang und Organisation nicht nötig. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 6, providerId: "demo-provider-18", providerName: "Demo-Projekt Repair-Café Esslingen",
    createdAt: day(-2), status: "active", demo: true, views: 37
  },
  {
    id: "demo-19", title: "Digitale Hilfe für Seniorinnen und Senioren",
    description: "Erkläre grundlegende Funktionen von Smartphone, Tablet und Videotelefonie. Du gehst auf Fragen ein und hilfst Schritt für Schritt, ohne private Passwörter oder Bankdaten einzusehen.",
    category: "Nachbarschaftshilfe", city: "Fellbach",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    commitment: "1–2 Stunden pro Woche", periodStart: day(8), periodEnd: day(120),
    skills: ["Digitale Unterstützung", "Geduld", "Erklären & Vermitteln"],
    requirements: "Sicherer Umgang mit Smartphone und Tablet sowie ein verantwortungsvoller Umgang mit persönlichen Daten. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 3, providerId: "demo-provider-19", providerName: "Demo-Projekt Digital dabei Fellbach",
    createdAt: day(-2), status: "active", demo: true, views: 51
  },
  {
    id: "demo-20", title: "Kulturveranstaltung barrierefrei mitgestalten",
    description: "Unterstütze ein kleines Kulturteam beim Empfang, bei der Orientierung im Gebäude und bei der Vorbereitung barrierearmer Informationen für Gäste.",
    category: "Kultur & Veranstaltungen", city: "Ostfildern",
    image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, 4 Stunden", periodStart: day(28), periodEnd: day(28),
    skills: ["Inklusion", "Veranstaltungsplanung", "Kommunikation", "Organisation"],
    requirements: "Offenheit für unterschiedliche Bedürfnisse und freundlicher Umgang. Aufgaben werden vor Ort erklärt. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 5, providerId: "demo-provider-20", providerName: "Demo-Projekt Kultur für alle Ostfildern",
    createdAt: day(-3), status: "active", demo: true, views: 29
  },
  {
    id: "demo-21", title: "Vorlesestunde in der Stadtteilbibliothek",
    description: "Lies Kindern kurze Geschichten vor und unterstütze das Team bei der Vorbereitung einer gemütlichen Vorleserunde. Bücher und Ablauf werden gemeinsam ausgewählt.",
    category: "Bildung & Nachhilfe", city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=85",
    commitment: "1 Stunde pro Woche", periodStart: day(12), periodEnd: day(100),
    skills: ["Leseförderung", "Vorlesen", "Kinder- und Jugendarbeit"],
    requirements: "Freude am Lesen und Zuverlässigkeit. Der Träger klärt die erforderlichen Schutzmaßnahmen. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 4, providerId: "demo-provider-21", providerName: "Demo-Projekt Bücherfreunde Stuttgart",
    createdAt: day(-1), status: "active", demo: true, views: 46
  },
  {
    id: "demo-22", title: "Begleitung bei inklusivem Freizeitangebot",
    description: "Unterstütze ein Team bei einem offenen Spielenachmittag. Du hilfst bei der Vorbereitung, erklärst Spiele und begleitest Teilnehmende nach ihren individuellen Bedürfnissen.",
    category: "Soziales", city: "Ludwigsburg",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche", periodStart: day(14), periodEnd: day(130),
    skills: ["Inklusion", "Empathie", "Teamarbeit", "Betreuung"],
    requirements: "Respektvoller Umgang und Teilnahme an einer Einführung. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 4, providerId: "demo-provider-22", providerName: "Demo-Projekt Gemeinsam aktiv Ludwigsburg",
    createdAt: day(-3), status: "active", demo: true, views: 32
  },
  {
    id: "demo-23", title: "Social Media für einen Naturschutzverein",
    description: "Hilf bei kurzen Beiträgen über Aktionen, Pflegeeinsätze und Artenvielfalt. Du kannst Texte schreiben, Fotos auswählen oder Ideen für Beiträge sammeln.",
    category: "Umwelt & Nachhaltigkeit", city: "Stuttgart",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    commitment: "2 Stunden pro Woche, flexibel", periodStart: day(7), periodEnd: day(150),
    skills: ["Social Media", "Schreiben & Redaktion", "Naturschutz", "Fotografie"],
    requirements: "Interesse an Natur und verständlicher Kommunikation. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 2, providerId: "demo-provider-23", providerName: "Demo-Projekt Naturstimme Stuttgart",
    createdAt: day(-2), status: "active", demo: true, views: 25
  },
  {
    id: "demo-24", title: "Helfende Hände bei der Lebensmittelausgabe",
    description: "Bereite Ausgabekisten vor, begrüße Gäste und unterstütze das Team bei der geordneten Ausgabe geretteter Lebensmittel.",
    category: "Soziales", city: "Esslingen",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85",
    commitment: "Einmalig, 3 Stunden", periodStart: day(22), periodEnd: day(22),
    skills: ["Lebensmittelrettung", "Logistik", "Teamarbeit", "Kommunikation"],
    requirements: "Zuverlässigkeit und Beachtung der Hygienehinweise. Beispielangebot für die Demo; keine reale Ausschreibung.",
    slots: 6, providerId: "demo-provider-24", providerName: "Demo-Projekt Gemeinsam teilen Esslingen",
    createdAt: day(-1), status: "active", demo: true, views: 34
  }

];

export const initialDemoState = (): PlatformState => ({
  profile: null,
  listings: demoListings,
  applications: [{
    id: "demo-application-1",
    listingId: "demo-1",
    applicantId: "demo-volunteer-1",
    applicantName: "Mia Beispiel",
    message: "Ich spiele seit einigen Jahren Fußball und würde gerne beim Jugendtraining mithelfen.",
    status: "accepted",
    createdAt: day(-3),
    providerId: "demo-provider-1"
  }],
  hoursRequests: [{
    id: "demo-hours-1",
    applicationId: "demo-application-1",
    listingId: "demo-1",
    userId: "demo-volunteer-1",
    userName: "Mia Beispiel",
    providerId: "demo-provider-1",
    hours: 3,
    period: "Dezember 2026",
    note: "Unterstützung bei zwei Trainingseinheiten.",
    status: "pending",
    createdAt: day(-1)
  }],
  reports: [],
  messages: [],
  reviews: []
});

/**
 * Keep static example listings visible when the app is connected to Supabase.
 * Real database listings are always retained and take precedence on ID collisions.
 * These examples remain clearly marked as demo entries; they are not written to Supabase.
 */
export function mergeRemoteListings(remoteListings: Listing[]): Listing[] {
  const remoteIds = new Set(remoteListings.map((listing) => listing.id));
  const missingExamples = demoListings.filter((listing) => !remoteIds.has(listing.id));
  return [...remoteListings, ...missingExamples].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

/**
 * Merge additional sample offers into an existing local demo state.
 * Existing records (including removed sample IDs and user-created offers) always win.
 */
export function mergeDemoState(saved: PlatformState, seed: PlatformState = initialDemoState()): PlatformState {
  const savedListings = Array.isArray(saved.listings) ? saved.listings : [];
  const savedIds = new Set(savedListings.map((listing) => listing.id));
  const missingExamples = seed.listings.filter((listing) => !savedIds.has(listing.id));

  return {
    ...seed,
    ...saved,
    listings: [...savedListings, ...missingExamples],
    applications: Array.isArray(saved.applications) ? saved.applications : seed.applications,
    hoursRequests: Array.isArray(saved.hoursRequests) ? saved.hoursRequests : seed.hoursRequests,
    reports: Array.isArray(saved.reports) ? saved.reports : seed.reports,
    messages: saved.messages ?? [],
    reviews: saved.reviews ?? []
  };
}
