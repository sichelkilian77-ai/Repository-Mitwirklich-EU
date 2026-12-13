import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Language = "de" | "en" | "fr" | "it" | "es";

const languageNames: Record<Language, string> = {
  de: "Deutsch",
  en: "English",
  fr: "Français",
  it: "Italiano",
  es: "Español"
};

const entries: Record<string, [string, string, string, string]> = {
  "Sprache auswählen": ["Choose language", "Choisir la langue", "Scegli la lingua", "Elegir idioma"],
  "Angebote entdecken": ["Discover opportunities", "Découvrir les missions", "Scopri le opportunità", "Descubrir oportunidades"],
  "Ehrenamt anbieten": ["Publish an opportunity", "Publier une mission bénévole", "Pubblica un'opportunità", "Publicar una oportunidad"],
  "So funktioniert's": ["How it works", "Comment ça marche", "Come funziona", "Cómo funciona"],
  "Mein Dashboard": ["My dashboard", "Mon tableau de bord", "La mia dashboard", "Mi panel"],
  "Dashboard": ["Dashboard", "Tableau de bord", "Dashboard", "Panel"],
  "Profil bearbeiten": ["Edit profile", "Modifier le profil", "Modifica profilo", "Editar perfil"],
  "Anbieterbereich": ["Publisher area", "Espace organisateur", "Area organizzatore", "Área de organización"],
  "Administration": ["Administration", "Administration", "Amministrazione", "Administración"],
  "Abmelden": ["Sign out", "Se déconnecter", "Esci", "Cerrar sesión"],
  "Anmelden": ["Sign in", "Se connecter", "Accedi", "Iniciar sesión"],
  "Registrieren": ["Create account", "Créer un compte", "Registrati", "Registrarse"],
  "Entdecken": ["Explore", "Découvrir", "Scopri", "Explorar"],
  "Alle Angebote": ["All opportunities", "Toutes les missions", "Tutte le opportunità", "Todas las oportunidades"],
  "Informationen": ["Information", "Informations", "Informazioni", "Información"],
  "Datenschutz": ["Privacy", "Confidentialité", "Privacy", "Privacidad"],
  "Impressum": ["Legal notice", "Mentions légales", "Note legali", "Aviso legal"],
  "Engagement sichtbar machen.": ["Make volunteering visible.", "Rendre l'engagement visible.", "Dare visibilità all'impegno.", "Hacer visible el voluntariado."],
  "Dein Einsatz zählt. Finde Engagement, das zu dir passt – direkt in deiner Nähe.": [
    "Your time matters. Find volunteering that suits you, right nearby.",
    "Ton engagement compte. Trouve une mission qui te correspond, près de chez toi.",
    "Il tuo impegno conta. Trova un'attività adatta a te, vicino a casa.",
    "Tu tiempo cuenta. Encuentra una actividad adecuada para ti, cerca de casa."
  ],
  "Gemeinsam mehr bewegen": ["Make a difference together", "Agir ensemble", "Fare la differenza insieme", "Cambiar las cosas juntos"],
  "Zeig, was du": ["Show what you can", "Montre ce que tu peux", "Mostra cosa puoi", "Demuestra lo que puedes"],
  "bewegen": ["change.", "changer.", "cambiare.", "cambiar."],
  "kannst.": ["", "", "", ""],
  "Finde ehrenamtliche Möglichkeiten, die zu deinen Interessen passen. Engagiere dich, sammle Erfahrungen und mach deinen Einsatz sichtbar.": [
    "Find volunteering opportunities that match your interests. Get involved, gain experience and make your contribution visible.",
    "Trouve des missions bénévoles correspondant à tes centres d'intérêt. Engage-toi, acquiers de l'expérience et valorise ta contribution.",
    "Trova opportunità di volontariato in linea con i tuoi interessi. Partecipa, acquisisci esperienza e rendi visibile il tuo contributo.",
    "Encuentra oportunidades de voluntariado que coincidan con tus intereses. Participa, adquiere experiencia y haz visible tu contribución."
  ],
  "Was möchtest du tun?": ["What would you like to do?", "Que souhaites-tu faire ?", "Cosa ti piacerebbe fare?", "¿Qué te gustaría hacer?"],
  "Wo suchst du?": ["Where are you looking?", "Où cherches-tu ?", "Dove stai cercando?", "¿Dónde buscas?"],
  "Ehrenamt finden": ["Find volunteering", "Trouver une mission", "Trova un'attività", "Encontrar voluntariado"],
  "Kostenlos & unverbindlich": ["Free and non-binding", "Gratuit et sans engagement", "Gratuito e senza impegno", "Gratis y sin compromiso"],
  "Engagement sichtbar machen": ["Make volunteering visible", "Valoriser l'engagement", "Dare visibilità all'impegno", "Visibilizar el voluntariado"],
  "Jetzt engagieren": ["Get involved", "S'engager maintenant", "Partecipa ora", "Participar ahora"],
  "Dein Einsatz zählt.": ["Your contribution matters.", "Ton engagement compte.", "Il tuo impegno conta.", "Tu contribución cuenta."],
  "Jede Stunde macht einen Unterschied.": ["Every hour makes a difference.", "Chaque heure fait la différence.", "Ogni ora fa la differenza.", "Cada hora marca la diferencia."],
  "Gemeinsam mehr erreichen": ["Achieve more together", "Aller plus loin ensemble", "Ottenere di più insieme", "Lograr más juntos"],
  "Finde dein Team vor Ort.": ["Find your local team.", "Trouve ton équipe locale.", "Trova il tuo team locale.", "Encuentra tu equipo local."],
  "Für alle, die etwas bewegen wollen": ["For everyone who wants to make a difference", "Pour celles et ceux qui veulent agir", "Per chi vuole fare la differenza", "Para quienes quieren marcar la diferencia"],
  "Einsatz dokumentieren": ["Document your contribution", "Documenter ton engagement", "Documenta il tuo impegno", "Documentar tu contribución"],
  "Alle Angebote entdecken": ["Explore all opportunities", "Découvrir toutes les missions", "Scopri tutte le opportunità", "Descubrir todas las oportunidades"],
  "Einfach loslegen": ["Get started", "Lance-toi", "Inizia subito", "Empieza ahora"],
  "Engagement, das": ["Volunteering that", "Un engagement qui", "Un impegno che", "Un voluntariado que"],
  "sichtbar": ["makes an impact", "se voit", "si vede", "se hace visible"],
  "wird.": ["", "", "", ""],
  "Von der ersten Suche bis zum persönlichen Engagement-Nachweis – Mitwirklich macht den Weg einfach.": [
    "From your first search to a personal volunteering record, Mitwirklich makes the process simple.",
    "De la première recherche à ton attestation d'engagement, Mitwirklich simplifie chaque étape.",
    "Dalla prima ricerca all'attestazione personale, Mitwirklich semplifica il percorso.",
    "Desde la primera búsqueda hasta tu certificado personal, Mitwirklich simplifica el proceso."
  ],
  "Finde das Engagement, das zu dir und deinem Alltag passt.": [
    "Find volunteering that fits you and your daily life.",
    "Trouve une mission adaptée à toi et à ton quotidien.",
    "Trova un'attività adatta a te e alla tua quotidianità.",
    "Encuentra una actividad que encaje contigo y con tu día a día."
  ],
  "Angebot erstellen": ["Create opportunity", "Créer une mission", "Crea un'opportunità", "Crear una oportunidad"],
  "Suchen": ["Search", "Rechercher", "Cerca", "Buscar"],
  "Filter": ["Filters", "Filtres", "Filtri", "Filtros"],
  "Zurücksetzen": ["Reset", "Réinitialiser", "Reimposta", "Restablecer"],
  "Kategorie": ["Category", "Catégorie", "Categoria", "Categoría"],
  "Zeitaufwand": ["Time commitment", "Temps requis", "Impegno di tempo", "Dedicación de tiempo"],
  "Zeitraum": ["Period", "Période", "Periodo", "Periodo"],
  "Aktuell werden alle aktiven Angebote angezeigt. Termine findest du in den Angebotsdetails.": [
    "All active opportunities are shown. Dates are available in the opportunity details.",
    "Toutes les missions actives sont affichées. Consulte les détails pour connaître les dates.",
    "Sono mostrate tutte le opportunità attive. Le date sono disponibili nei dettagli.",
    "Se muestran todas las oportunidades activas. Encontrarás las fechas en los detalles."
  ],
  "Ergebnisse anzeigen": ["Show results", "Afficher les résultats", "Mostra risultati", "Mostrar resultados"],
  "Sortieren": ["Sort", "Trier", "Ordina", "Ordenar"],
  "Empfehlung": ["Recommended", "Recommandé", "Consigliati", "Recomendado"],
  "Neueste zuerst": ["Newest first", "Les plus récentes", "Prima i più recenti", "Más recientes primero"],
  "Alphabetisch": ["Alphabetically", "Ordre alphabétique", "In ordine alfabetico", "Alfabéticamente"],
  "Keine passenden Angebote gefunden": ["No matching opportunities found", "Aucune mission correspondante", "Nessuna opportunità corrispondente", "No se encontraron oportunidades adecuadas"],
  "Ändere deine Suche oder entferne einzelne Filter.": ["Change your search or remove individual filters.", "Modifie ta recherche ou retire certains filtres.", "Modifica la ricerca o rimuovi alcuni filtri.", "Cambia tu búsqueda o elimina algunos filtros."],
  "Angebot nicht gefunden": ["Opportunity not found", "Mission introuvable", "Opportunità non trovata", "Oportunidad no encontrada"],
  "Zur Angebotsübersicht": ["Back to opportunities", "Retour aux missions", "Torna alle opportunità", "Volver a las oportunidades"],
  "Über diese Tätigkeit": ["About this role", "À propos de cette mission", "Informazioni sull'attività", "Sobre esta actividad"],
  "Gesucht werden": ["What we're looking for", "Profil recherché", "Chi cerchiamo", "A quién buscamos"],
  "Das solltest du mitbringen": ["What you should bring", "Ce qu'il faut apporter", "Cosa serve", "Qué necesitas aportar"],
  "Angebot melden": ["Report opportunity", "Signaler la mission", "Segnala l'opportunità", "Denunciar oportunidad"],
  "Jetzt bewerben": ["Apply now", "Postuler", "Candidati ora", "Solicitar ahora"],
  "Deine Kontaktdaten werden nicht öffentlich angezeigt.": ["Your contact details are not public.", "Tes coordonnées ne sont pas publiques.", "I tuoi contatti non sono pubblici.", "Tus datos de contacto no son públicos."],
  "Über den Anbieter": ["About the publisher", "À propos de l'organisateur", "Informazioni sull'organizzatore", "Sobre la organización"],
  "Dein Engagement beginnt hier": ["Your volunteering starts here", "Ton engagement commence ici", "Il tuo impegno inizia qui", "Tu voluntariado empieza aquí"],
  "Zusammen lässt sich mehr bewegen.": ["Together, we can make a difference.", "Ensemble, nous pouvons faire bouger les choses.", "Insieme possiamo fare la differenza.", "Juntos podemos lograr más."],
  "Finde Menschen, Projekte und Aufgaben, die zu dir passen.": ["Find people, projects and roles that suit you.", "Trouve des personnes, des projets et des missions qui te correspondent.", "Trova persone, progetti e attività adatti a te.", "Encuentra personas, proyectos y tareas que encajen contigo."],
  "Willkommen zurück": ["Welcome back", "Bon retour", "Bentornato", "Te damos la bienvenida"],
  "Schön, dass du dabei bist": ["Glad to have you", "Heureux de t'accueillir", "Felici di averti con noi", "Nos alegra que estés aquí"],
  "Schön, dich zu sehen.": ["Good to see you.", "Ravi de te revoir.", "Piacere di rivederti.", "Qué gusto verte."],
  "Erstelle dein Konto.": ["Create your account.", "Crée ton compte.", "Crea il tuo account.", "Crea tu cuenta."],
  "Melde dich an und mach dort weiter, wo du aufgehört hast.": ["Sign in and pick up where you left off.", "Connecte-toi et reprends là où tu en étais.", "Accedi e riprendi da dove avevi lasciato.", "Inicia sesión y continúa donde lo dejaste."],
  "Ein paar Angaben – und du bist bereit, etwas zu bewegen.": ["A few details and you're ready to make a difference.", "Quelques informations et tu es prêt à agir.", "Bastano pochi dati per iniziare a fare la differenza.", "Unos pocos datos y estarás listo para marcar la diferencia."],
  "Ich möchte helfen": ["I want to volunteer", "Je veux faire du bénévolat", "Voglio fare volontariato", "Quiero colaborar como voluntario"],
  "Engagement entdecken": ["Explore volunteering", "Découvrir des missions", "Scopri il volontariato", "Descubrir voluntariado"],
  "Ich suche Hilfe": ["I'm looking for volunteers", "Je cherche des bénévoles", "Cerco volontari", "Busco voluntarios"],
  "Angebote veröffentlichen": ["Publish opportunities", "Publier des missions", "Pubblica opportunità", "Publicar oportunidades"],
  "Vorname": ["First name", "Prénom", "Nome", "Nombre"],
  "Nachname": ["Last name", "Nom", "Cognome", "Apellidos"],
  "E-Mail-Adresse": ["Email address", "Adresse e-mail", "Indirizzo e-mail", "Correo electrónico"],
  "Passwort": ["Password", "Mot de passe", "Password", "Contraseña"],
  "Wohnort": ["City", "Ville", "Città", "Localidad"],
  "Altersgruppe": ["Age group", "Tranche d'âge", "Fascia d'età", "Grupo de edad"],
  "Was interessiert dich?": ["What are you interested in?", "Quels sont tes centres d'intérêt ?", "Cosa ti interessa?", "¿Qué te interesa?"],
  "Wähle mehrere Bereiche.": ["Choose several areas.", "Choisis plusieurs domaines.", "Scegli più aree.", "Elige varias áreas."],
  "Deine Fähigkeiten": ["Your skills", "Tes compétences", "Le tue competenze", "Tus habilidades"],
  "Name deiner Organisation / deines Projekts": ["Name of your organisation / project", "Nom de ton organisation / projet", "Nome dell'organizzazione / progetto", "Nombre de tu organización / proyecto"],
  "Kurze Beschreibung": ["Short description", "Brève description", "Breve descrizione", "Descripción breve"],
  "Demo-Modus: Du kannst dich mit beliebigen Testdaten anmelden. Es wird keine E-Mail versendet.": [
    "Demo mode: You can sign in with any test details. No email will be sent.",
    "Mode démo : tu peux te connecter avec des données de test. Aucun e-mail ne sera envoyé.",
    "Modalità demo: puoi accedere con dati di prova qualsiasi. Non verrà inviata alcuna e-mail.",
    "Modo demo: puedes iniciar sesión con cualquier dato de prueba. No se enviará ningún correo."
  ],
  "Für Organisationen & Engagierte": ["For organisations and volunteers", "Pour les organisations et les bénévoles", "Per organizzazioni e volontari", "Para organizaciones y voluntarios"],
  "Ehrenamt": ["Volunteering", "Bénévolat", "Volontariato", "Voluntariado"],
  "anbieten.": ["publish.", "publier.", "pubblicare.", "publicar."],
  "Erstelle ein Inserat und finde Menschen, die dein Projekt unterstützen möchten.": [
    "Create a listing and find people who want to support your project.",
    "Publie une annonce et trouve des personnes prêtes à soutenir ton projet.",
    "Crea un annuncio e trova persone che vogliono sostenere il tuo progetto.",
    "Publica una oferta y encuentra personas que quieran apoyar tu proyecto."
  ],
  "Dein Angebot": ["Your opportunity", "Ta mission", "La tua opportunità", "Tu oportunidad"],
  "Gib deiner Suche einen klaren Titel und beschreibe, worum es geht.": [
    "Give your listing a clear title and describe what the role involves.",
    "Donne un titre clair à ton annonce et décris la mission.",
    "Dai un titolo chiaro all'annuncio e descrivi l'attività.",
    "Pon un título claro a tu oferta y describe en qué consiste."
  ],
  "Titel der Tätigkeit": ["Role title", "Titre de la mission", "Titolo dell'attività", "Título de la actividad"],
  "Beschreibung": ["Description", "Description", "Descrizione", "Descripción"],
  "Ort & Zeitraum": ["Location & dates", "Lieu et période", "Luogo e periodo", "Lugar y fechas"],
  "Wo findet das Engagement statt und wann wird Unterstützung gesucht?": [
    "Where will the volunteering take place and when is help needed?",
    "Où aura lieu la mission et à quel moment as-tu besoin d'aide ?",
    "Dove si svolgerà l'attività e quando serve aiuto?",
    "¿Dónde tendrá lugar el voluntariado y cuándo se necesita ayuda?"
  ],
  "Standort": ["Location", "Lieu", "Luogo", "Ubicación"],
  "Startdatum": ["Start date", "Date de début", "Data di inizio", "Fecha de inicio"],
  "Enddatum": ["End date", "Date de fin", "Data di fine", "Fecha de fin"],
  "Wen suchst du?": ["Who are you looking for?", "Qui recherches-tu ?", "Chi stai cercando?", "¿A quién buscas?"],
  "Welche Fähigkeiten und Voraussetzungen sind hilfreich?": [
    "Which skills and requirements would be useful?",
    "Quelles compétences et conditions sont utiles ?",
    "Quali competenze e requisiti sono utili?",
    "¿Qué habilidades y requisitos serían útiles?"
  ],
  "Benötigte Fähigkeiten": ["Skills needed", "Compétences requises", "Competenze richieste", "Habilidades necesarias"],
  "Voraussetzungen": ["Requirements", "Conditions", "Requisiti", "Requisitos"],
  "Anzahl gesuchter Helfer": ["Number of volunteers needed", "Nombre de bénévoles recherchés", "Numero di volontari richiesti", "Número de voluntarios necesarios"],
  "Deine Kontaktdaten bleiben geschützt und werden nicht öffentlich angezeigt.": [
    "Your contact details remain private and are not displayed publicly.",
    "Tes coordonnées restent privées et ne sont pas affichées publiquement.",
    "I tuoi contatti restano privati e non vengono mostrati pubblicamente.",
    "Tus datos de contacto permanecen privados y no se muestran públicamente."
  ],
  "Deine Angaben": ["Your details", "Tes informations", "I tuoi dati", "Tus datos"],
  "Profil": ["Profile", "Profil", "Profilo", "Perfil"],
  "bearbeiten.": ["edit.", "modifier.", "modificare.", "editar."],
  "Halte deine Informationen und Interessen auf dem neuesten Stand.": [
    "Keep your information and interests up to date.",
    "Garde tes informations et tes centres d'intérêt à jour.",
    "Mantieni aggiornati i tuoi dati e interessi.",
    "Mantén actualizados tus datos e intereses."
  ],
  "Persönliche Angaben": ["Personal details", "Informations personnelles", "Dati personali", "Datos personales"],
  "Interessen & Fähigkeiten": ["Interests & skills", "Centres d'intérêt et compétences", "Interessi e competenze", "Intereses y habilidades"],
  "Interessen": ["Interests", "Centres d'intérêt", "Interessi", "Intereses"],
  "Fähigkeiten": ["Skills", "Compétences", "Competenze", "Habilidades"],
  "Erfahrungen": ["Experience", "Expérience", "Esperienza", "Experiencia"],
  "Verfügbarkeit (mit Komma trennen)": ["Availability (separate with commas)", "Disponibilités (séparées par des virgules)", "Disponibilità (separate da virgole)", "Disponibilidad (separar con comas)"],
  "Maximaler Zeitaufwand pro Woche (Stunden)": ["Maximum time per week (hours)", "Temps maximum par semaine (heures)", "Impegno massimo settimanale (ore)", "Tiempo máximo por semana (horas)"],
  "Name der Organisation": ["Organisation name", "Nom de l'organisation", "Nome dell'organizzazione", "Nombre de la organización"],
  "Website": ["Website", "Site web", "Sito web", "Sitio web"],
  "Deine Profildaten sind nicht öffentlich sichtbar.": [
    "Your profile details are not publicly visible.",
    "Les informations de ton profil ne sont pas visibles publiquement.",
    "I dati del tuo profilo non sono visibili pubblicamente.",
    "Los datos de tu perfil no son visibles públicamente."
  ],
  "Konto löschen": ["Delete account", "Supprimer le compte", "Elimina account", "Eliminar cuenta"],
  "Dein Bereich": ["Your space", "Ton espace", "La tua area", "Tu espacio"],
  "Profil vervollständigen": ["Complete your profile", "Compléter ton profil", "Completa il profilo", "Completa tu perfil"],
  "Dein Verwaltungsbereich": ["Your management area", "Ton espace de gestion", "La tua area di gestione", "Tu área de gestión"],
  "Anbieter-": ["Publisher ", "Espace ", "Area ", "Panel de "],
  "Dashboard.": ["dashboard.", "organisateur.", "organizzatore.", "organización."],
  "Verwalte deine Inserate, Bewerbungen und Stundenbestätigungen.": [
    "Manage your listings, applications and hour confirmations.",
    "Gère tes annonces, candidatures et validations d'heures.",
    "Gestisci annunci, candidature e conferme delle ore.",
    "Gestiona tus ofertas, solicitudes y confirmaciones de horas."
  ],
  "Neues Angebot": ["New opportunity", "Nouvelle mission", "Nuova opportunità", "Nueva oportunidad"],
  "Dein Engagement": ["Your volunteering", "Ton engagement", "Il tuo impegno", "Tu voluntariado"],
  "Meine": ["My", "Mes", "Le mie", "Mis"],
  "Bewerbungen.": ["applications.", "candidatures.", "candidature.", "solicitudes."],
  "Behalte den Überblick über deine Anfragen und Einsätze.": [
    "Keep track of your applications and volunteering activities.",
    "Suis tes candidatures et tes missions.",
    "Tieni sotto controllo le candidature e le attività.",
    "Haz un seguimiento de tus solicitudes y actividades."
  ],
  "Stunden einreichen": ["Submit hours", "Déclarer des heures", "Invia le ore", "Enviar horas"],
  "Dein bestätigtes Engagement": ["Your confirmed volunteering", "Ton engagement confirmé", "Il tuo impegno confermato", "Tu voluntariado confirmado"],
  "Punkte": ["Points", "Points", "Punti", "Puntos"],
  "Zertifikate.": ["Certificates.", "Attestations.", "Certificati.", "Certificados."],
  "Plattformverwaltung": ["Platform administration", "Administration de la plateforme", "Amministrazione della piattaforma", "Administración de la plataforma"],
  "Admin-": ["Admin ", "Admin ", "Admin ", "Admin "],
  "Bereich.": ["area.", "zone.", "area.", "área."],
  "Über die Plattform": ["About the platform", "À propos de la plateforme", "Informazioni sulla piattaforma", "Sobre la plataforma"],
  "Diese Seite gibt es nicht.": ["This page does not exist.", "Cette page n'existe pas.", "Questa pagina non esiste.", "Esta página no existe."],
  "Zur Startseite": ["Go to homepage", "Retour à l'accueil", "Torna alla home", "Ir al inicio"],
  "Du bist angemeldet.": ["You are signed in.", "Tu es connecté.", "Hai effettuato l'accesso.", "Has iniciado sesión."],
  "Dein Konto wurde erstellt.": ["Your account has been created.", "Ton compte a été créé.", "Il tuo account è stato creato.", "Tu cuenta ha sido creada."],
  "Das hat nicht funktioniert.": ["That did not work.", "Cela n'a pas fonctionné.", "Qualcosa è andato storto.", "No ha funcionado."],
  "Konto erstellen": ["Create account", "Créer un compte", "Crea account", "Crear cuenta"],
  "Noch kein Konto?": ["No account yet?", "Pas encore de compte ?", "Non hai ancora un account?", "¿Aún no tienes una cuenta?"],
  "Du hast bereits ein Konto?": ["Already have an account?", "Tu as déjà un compte ?", "Hai già un account?", "¿Ya tienes una cuenta?"],
  "Jetzt registrieren": ["Register now", "S'inscrire", "Registrati ora", "Regístrate ahora"],
  "Einen Moment ...": ["One moment ...", "Un instant ...", "Un momento ...", "Un momento ..."],
  "Dein Profil wurde gespeichert.": ["Your profile has been saved.", "Ton profil a été enregistré.", "Il tuo profilo è stato salvato.", "Tu perfil se ha guardado."],
  "Änderungen speichern": ["Save changes", "Enregistrer les modifications", "Salva le modifiche", "Guardar cambios"],
  "Bitte melde dich zuerst an.": ["Please sign in first.", "Connecte-toi d'abord.", "Accedi prima.", "Inicia sesión primero."],
  "Du benötigst ein Anbieterprofil.": ["You need a publisher profile.", "Tu as besoin d'un profil organisateur.", "È necessario un profilo organizzatore.", "Necesitas un perfil de organización."],
  "Profilbild hochladen": ["Upload profile picture", "Téléverser une photo de profil", "Carica immagine del profilo", "Subir foto de perfil"],
  "Profilbild-Vorschau": ["Profile picture preview", "Aperçu de la photo de profil", "Anteprima immagine profilo", "Vista previa de la foto de perfil"],
  "JPG, PNG oder WebP · maximal 2 MB": ["JPG, PNG or WebP · maximum 2 MB", "JPG, PNG ou WebP · 2 Mo maximum", "JPG, PNG o WebP · massimo 2 MB", "JPG, PNG o WebP · máximo 2 MB"],
  "Bitte lade ein JPG-, PNG- oder WebP-Bild hoch.": ["Please upload a JPG, PNG or WebP image.", "Téléverse une image JPG, PNG ou WebP.", "Carica un'immagine JPG, PNG o WebP.", "Sube una imagen JPG, PNG o WebP."],
  "Das Profilbild darf maximal 2 MB groß sein.": ["The profile picture must be no larger than 2 MB.", "La photo de profil ne doit pas dépasser 2 Mo.", "L'immagine del profilo non deve superare 2 MB.", "La foto de perfil no puede superar los 2 MB."],
  "Profilbild-Upload fehlgeschlagen: ": ["Profile picture upload failed: ", "Échec du téléversement de la photo : ", "Caricamento immagine profilo non riuscito: ", "Error al subir la foto de perfil: "],
  "Profilbild hochgeladen. Speichere anschließend deine Änderungen.": ["Profile picture uploaded. Save your changes afterwards.", "Photo téléversée. Enregistre ensuite tes modifications.", "Immagine caricata. Salva le modifiche.", "Foto subida. Guarda los cambios a continuación."],
  "Profilbild für die lokale Demo geladen. Speichere anschließend deine Änderungen.": ["Profile picture loaded for the local demo. Save your changes afterwards.", "Photo chargée pour la démo locale. Enregistre ensuite tes modifications.", "Immagine caricata per la demo locale. Salva le modifiche.", "Foto cargada para la demo local. Guarda los cambios a continuación."],
  "Profilbild konnte nicht gelesen werden.": ["The profile picture could not be read.", "Impossible de lire la photo de profil.", "Impossibile leggere l'immagine del profilo.", "No se pudo leer la foto de perfil."],
  "Du wurdest abgemeldet.": ["You have been signed out.", "Tu as été déconnecté.", "Hai effettuato la disconnessione.", "Has cerrado sesión."],
  "Abmelden fehlgeschlagen.": ["Sign-out failed.", "Échec de la déconnexion.", "Disconnessione non riuscita.", "Error al cerrar sesión."],
  "Profilbild": ["Profile picture", "Photo de profil", "Immagine del profilo", "Foto de perfil"],
  "Profilbild hochladen": ["Upload profile picture", "Téléverser une photo de profil", "Carica immagine del profilo", "Subir foto de perfil"],
  "Speichert ...": ["Saving ...", "Enregistrement ...", "Salvataggio ...", "Guardando ..."],
  "Möchtest du dein Demo-Konto wirklich löschen?": ["Are you sure you want to delete your demo account?", "Voulez-vous vraiment supprimer votre compte de démonstration ?", "Vuoi davvero eliminare il tuo account demo?", "¿Seguro que quieres eliminar tu cuenta de demostración?"],
  "Demo-Konto gelöscht.": ["Demo account deleted.", "Compte de démonstration supprimé.", "Account demo eliminato.", "Cuenta de demostración eliminada."],
  "Speichern fehlgeschlagen.": ["Saving failed.", "Échec de l'enregistrement.", "Salvataggio non riuscito.", "Error al guardar."],
  "Änderungen speichern": ["Save changes", "Enregistrer les modifications", "Salva le modifiche", "Guardar cambios"],
  "Anbieterprofil": ["Publisher profile", "Profil de l'organisateur", "Profilo organizzatore", "Perfil de organización"],
  "Ehrenamt anbieten.": ["Publish a volunteer role.", "Publier une mission bénévole.", "Pubblica un'attività di volontariato.", "Publicar un puesto de voluntariado."],
  "Profil bearbeiten.": ["Edit profile.", "Modifier le profil.", "Modifica profilo.", "Editar perfil."],
  "Meine Bewerbungen.": ["My applications.", "Mes candidatures.", "Le mie candidature.", "Mis solicitudes."],
  "Anbieter-Dashboard.": ["Publisher dashboard.", "Tableau de bord organisateur.", "Dashboard organizzatore.", "Panel de organización."],
  "Für Vereine & Initiativen": ["For clubs and initiatives", "Pour les associations et initiatives", "Per associazioni e iniziative", "Para asociaciones e iniciativas"],
  "Du suchst helfende Hände?": ["Looking for helping hands?", "Tu cherches des bénévoles ?", "Cerchi una mano?", "¿Buscas personas voluntarias?"],
  "Sicher & transparent": ["Safe and transparent", "Sûr et transparent", "Sicuro e trasparente", "Seguro y transparente"],
  "Finde deinen Platz": ["Find your place", "Trouve ta place", "Trova il tuo posto", "Encuentra tu lugar"],
  "entdecken.": ["discover.", "à découvrir.", "da scoprire.", "por descubrir."],
  "Dein Einsatz zählt.": ["Your contribution matters.", "Ton engagement compte.", "Il tuo impegno conta.", "Tu contribución cuenta."],
  "Schön, dass du dich engagierst. Hier ist dein Überblick.": ["Thank you for getting involved. Here's your overview.", "Merci pour ton engagement. Voici ton aperçu.", "Grazie per il tuo impegno. Ecco il riepilogo.", "Gracias por participar. Aquí tienes tu resumen."],
  "Deine Punkte": ["Your points", "Tes points", "I tuoi punti", "Tus puntos"],
  "1 bestätigte Stunde = 1 Punkt": ["1 confirmed hour = 1 point", "1 heure confirmée = 1 point", "1 ora confermata = 1 punto", "1 hora confirmada = 1 punto"],
  "Bestätigte Stunden": ["Confirmed hours", "Heures confirmées", "Ore confermate", "Horas confirmadas"],
  "Dein Engagement zählt": ["Your contribution counts", "Ton engagement compte", "Il tuo impegno conta", "Tu contribución cuenta"],
  "Abgeschlossene Tätigkeiten": ["Completed roles", "Missions terminées", "Attività completate", "Actividades completadas"],
  "Bestätigte Einsätze": ["Confirmed activities", "Missions confirmées", "Attività confermate", "Actividades confirmadas"],
  "Aktive Bewerbungen": ["Active applications", "Candidatures actives", "Candidature attive", "Solicitudes activas"],
  "Offene Rückmeldungen": ["Pending responses", "Réponses en attente", "Risposte in sospeso", "Respuestas pendientes"],
  "Verwalten": ["Manage", "Gérer", "Gestisci", "Gestionar"],
  "Alle ansehen": ["View all", "Tout voir", "Mostra tutto", "Ver todo"],
  "Schnellzugriff": ["Quick access", "Accès rapide", "Accesso rapido", "Acceso rápido"],
  "Tipp": ["Tip", "Conseil", "Consiglio", "Consejo"],
  "Meine Inserate": ["My listings", "Mes annonces", "I miei annunci", "Mis ofertas"],
  "Aufrufe deiner Inserate": ["Views of your listings", "Vues de tes annonces", "Visualizzazioni dei tuoi annunci", "Visitas a tus ofertas"],
  "Bewerbungen": ["Applications", "Candidatures", "Candidature", "Solicitudes"],
  "Angenommen": ["Accepted", "Acceptées", "Accettate", "Aceptadas"],
  "Offene Stundenanfragen": ["Pending hour confirmations", "Demandes d'heures en attente", "Richieste di ore in sospeso", "Solicitudes de horas pendientes"],
  "Aktiv": ["Active", "Active", "Attivo", "Activa"],
  "Pausiert": ["Paused", "En pause", "In pausa", "En pausa"],
  "Besetzt": ["Filled", "Pourvu", "Coperto", "Cubierto"],
  "Entfernt": ["Removed", "Supprimé", "Rimosso", "Eliminado"],
  "Der Anbieter prüft deine Angabe. Erst nach Bestätigung werden Punkte gutgeschrieben.": ["The publisher reviews your submission. Points are credited only after confirmation.", "L'organisateur vérifie ta déclaration. Les points sont attribués après confirmation.", "L'organizzatore verifica la segnalazione. I punti vengono assegnati solo dopo la conferma.", "La organización revisa tu declaración. Los puntos se asignan solo tras la confirmación."],
  "Dein Punktestand startet hier.": ["Your points journey starts here.", "Ton compteur de points commence ici.", "Il tuo punteggio inizia qui.", "Tu puntuación empieza aquí."],
  "Ehrenamt entdecken": ["Explore volunteering", "Découvrir le bénévolat", "Scopri il volontariato", "Descubrir el voluntariado"],
  "Punkte.": ["points.", "points.", "punti.", "puntos."],
  "Jede bestätigte Stunde zählt als ein Punkt. Nur bestätigte Stunden fließen in deinen Nachweis ein.": ["Every confirmed hour counts as one point. Only confirmed hours appear on your record.", "Chaque heure confirmée vaut un point. Seules les heures validées figurent sur ton attestation.", "Ogni ora confermata vale un punto. Solo le ore confermate compaiono nell'attestato.", "Cada hora confirmada equivale a un punto. Solo las horas confirmadas aparecen en tu certificado."],
  "Dein Engagement auf Papier": ["Your volunteering, documented", "Ton engagement sur papier", "Il tuo impegno su carta", "Tu voluntariado por escrito"],
  "Erstelle einen persönlichen PDF-Nachweis deiner bestätigten Tätigkeiten.": ["Create a personal PDF record of your confirmed activities.", "Crée une attestation PDF personnelle de tes missions confirmées.", "Crea un attestato PDF personale delle attività confermate.", "Crea un certificado PDF personal de tus actividades confirmadas."],
  "Persönlicher Nachweis": ["Personal record", "Attestation personnelle", "Attestato personale", "Certificado personal"],
  "Stunden bestätigt": ["Hours confirmed", "Heures confirmées", "Ore confermate", "Horas confirmadas"],
  "Punkte gesammelt": ["Points earned", "Points obtenus", "Punti ottenuti", "Puntos conseguidos"],
  "Tätigkeiten": ["Activities", "Missions", "Attività", "Actividades"],
  "PDF-Zertifikat erstellen": ["Create PDF certificate", "Créer une attestation PDF", "Crea attestato PDF", "Crear certificado PDF"],
  "Prüfe gemeldete Inhalte und verwalte veröffentlichte Angebote.": ["Review reported content and manage published opportunities.", "Examine les contenus signalés et gère les missions publiées.", "Controlla i contenuti segnalati e gestisci le opportunità pubblicate.", "Revisa el contenido denunciado y gestiona las oportunidades publicadas."],
  "Offene Meldungen": ["Open reports", "Signalements ouverts", "Segnalazioni aperte", "Denuncias abiertas"],
  "Aktive Inserate": ["Active listings", "Annonces actives", "Annunci attivi", "Ofertas activas"],
  "Über die Plattform – Schritt für Schritt.": ["About the platform – step by step.", "La plateforme – étape par étape.", "La piattaforma – passo dopo passo.", "La plataforma – paso a paso."],
  "Bewirb dich direkt": ["Apply directly", "Postule directement", "Candidati direttamente", "Solicita directamente"],
  "Engagiere dich vor Ort": ["Get involved locally", "Engage-toi près de chez toi", "Impegnati sul territorio", "Participa en tu comunidad"],
  "Stunden bestätigen lassen": ["Get your hours confirmed", "Faire confirmer tes heures", "Fai confermare le tue ore", "Confirma tus horas"],
  "Mach deinen Einsatz sichtbar": ["Make your contribution visible", "Rends ton engagement visible", "Rendi visibile il tuo impegno", "Haz visible tu contribución"],
  "Sicher engagieren:": ["Volunteer safely:", "S'engager en toute sécurité :", "Impegnarsi in sicurezza:", "Participa de forma segura:"],
  "Jetzt starten": ["Get started", "Commencer", "Inizia ora", "Empezar ahora"]
};

const index: Record<Language, Record<string, string>> = { de: {}, en: {}, fr: {}, it: {}, es: {} };
for (const [key, values] of Object.entries(entries)) {
  index.en[key] = values[0];
  index.fr[key] = values[1];
  index.it[key] = values[2];
  index.es[key] = values[3];
}

type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; names: Record<Language, string> };
const LanguageContext = createContext<LanguageContextValue | null>(null);
const LANGUAGE_KEY = "mitwirklich-language-v1";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      return saved === "en" || saved === "fr" || saved === "it" || saved === "es" ? saved : "de";
    } catch { return "de"; }
  });
  const setLanguage = (next: Language) => {
    try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* language still changes for this session */ }
    setLanguageState(next);
  };
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const value = useMemo(() => ({ language, setLanguage, names: languageNames }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider.");
  return context;
}

export function t(key: string) {
  let language: Language = "de";
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === "en" || saved === "fr" || saved === "it" || saved === "es") language = saved;
  } catch { /* use German */ }
  return index[language][key] || key;
}
