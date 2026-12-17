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
  "Bitte melde dich zuerst an.": ["Please sign in first.", "Connecte-toi d'abord.", "Accedi prima.", "Inicia sesión primero."],
  "Du benötigst ein Anbieterprofil.": ["You need a publisher profile.", "Tu as besoin d'un profil organisateur.", "È necessario un profilo organizzatore.", "Necesitas un perfil de organización."],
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
  "Jetzt starten": ["Get started", "Commencer", "Inizia ora", "Empezar ahora"],
  "Herz fürs Ehrenamt": ["A heart for volunteering", "Le cœur du bénévolat", "Il cuore del volontariato", "Corazón por el voluntariado"],
  "Finde dein Ehrenamt": ["Find your volunteering role", "Trouve ta mission bénévole", "Trova la tua attività di volontariato", "Encuentra tu puesto de voluntariado"],
  "Entdecke Angebote, die zu deinen Interessen, Fähigkeiten und deiner Zeit passen.": ["Discover opportunities that fit your interests, skills and availability.", "Découvre des missions adaptées à tes intérêts, tes compétences et tes disponibilités.", "Scopri opportunità adatte ai tuoi interessi, competenze e disponibilità.", "Descubre oportunidades que se ajusten a tus intereses, habilidades y disponibilidad."],
  "Engagiere dich": ["Get involved", "Engage-toi", "Partecipa", "Implícate"],
  "Bewirb dich mit einer kurzen Nachricht und lerne den Anbieter kennen.": ["Apply with a short message and get to know the publisher.", "Postule avec un court message et fais connaissance avec l'organisateur.", "Candidati con un breve messaggio e conosci l'organizzatore.", "Solicita el puesto con un breve mensaje y conoce a la organización."],
  "Mach es sichtbar": ["Make it visible", "Rends-le visible", "Rendilo visibile", "Hazlo visible"],
  "Lass deine Stunden bestätigen und sammle Punkte für deinen Nachweis.": ["Get your hours confirmed and collect points for your record.", "Fais confirmer tes heures et cumule des points pour ton attestation.", "Fai confermare le tue ore e accumula punti per il tuo attestato.", "Confirma tus horas y acumula puntos para tu certificado."],
  "Erreiche Menschen, die sich engagieren wollen. Erstelle kostenlos ein Angebot und finde Unterstützung für dein Projekt.": [
    "Reach people who want to get involved. Publish a free opportunity and find support for your project.",
    "Atteins des personnes qui souhaitent s'engager. Publie gratuitement une mission et trouve de l'aide pour ton projet.",
    "Raggiungi persone che vogliono impegnarsi. Pubblica gratuitamente un'opportunità e trova supporto per il tuo progetto.",
    "Llega a personas que quieren colaborar. Publica una oportunidad gratis y encuentra apoyo para tu proyecto."
  ],
  "Filter zurücksetzen": ["Clear filters", "Effacer les filtres", "Azzera filtri", "Borrar filtros"],
  "Demo-Angebot": ["Demo listing", "Mission de démonstration", "Annuncio demo", "Oferta de demostración"],
  "Dieses Beispielangebot ist nur zur Ansicht. Bewerbungen sind nicht möglich.": ["This is a demo listing for display only. Applications are disabled.", "Cette annonce est un exemple destiné à l’affichage. Les candidatures ne sont pas possibles.", "Questo è un annuncio dimostrativo solo da consultare. Non è possibile candidarsi.", "Esta oferta es solo un ejemplo para mostrar. No se admiten solicitudes."],
  "Ist dir etwas aufgefallen?": ["Notice something?", "Tu as remarqué quelque chose ?", "Hai notato qualcosa?", "¿Has observado algo?"],
  "Anbieter": ["Publisher", "Organisateur", "Organizzatore", "Organización"],
  "Du hast dich bereits beworben": ["You have already applied", "Tu as déjà postulé", "Ti sei già candidato", "Ya has presentado tu solicitud"],
  "Bewerbung ansehen": ["View application", "Voir la candidature", "Visualizza candidatura", "Ver solicitud"],
  "Das ist dein eigenes Angebot.": ["This is your own listing.", "C'est ta propre annonce.", "Questo è il tuo annuncio.", "Esta es tu propia oferta."],
  "Die Kontaktaufnahme läuft zunächst über deine Bewerbung. Weitere Informationen erhältst du nach der Rückmeldung.": [
    "Initial contact takes place through your application. You'll receive more information after a response.",
    "Le premier contact passe par ta candidature. Tu recevras plus d'informations après la réponse.",
    "Il primo contatto avviene tramite la candidatura. Riceverai ulteriori informazioni dopo la risposta.",
    "El primer contacto se realiza mediante tu solicitud. Recibirás más información tras la respuesta."
  ],
  "Deine Nachricht": ["Your message", "Ton message", "Il tuo messaggio", "Tu mensaje"],
  "Deine Bewerbung ist nur für den Anbieter sichtbar.": ["Only the publisher can see your application.", "Seul l'organisateur peut voir ta candidature.", "Solo l'organizzatore può vedere la tua candidatura.", "Solo la organización puede ver tu solicitud."],
  "Beschreibe kurz, warum dieses Angebot überprüft werden sollte.": ["Briefly explain why this listing should be reviewed.", "Explique brièvement pourquoi cette annonce doit être examinée.", "Spiega brevemente perché questo annuncio dovrebbe essere verificato.", "Explica brevemente por qué debería revisarse esta oferta."],
  "Grund der Meldung": ["Reason for report", "Motif du signalement", "Motivo della segnalazione", "Motivo de la denuncia"],
  "Meldung absenden": ["Submit report", "Envoyer le signalement", "Invia segnalazione", "Enviar denuncia"],
  "Es war noch nie so einfach, mein Engagement mit meinem Alltag zu verbinden.": [
    "It has never been easier to fit volunteering into my everyday life.",
    "Il n'a jamais été aussi simple d'intégrer le bénévolat à mon quotidien.",
    "Non è mai stato così facile conciliare il volontariato con la vita quotidiana.",
    "Nunca había sido tan fácil compaginar el voluntariado con mi día a día."
  ],
  "Demo-Nutzerin": ["Demo user", "Utilisatrice de démonstration", "Utente demo", "Usuaria de demostración"],
  "Unter 16": ["Under 16", "Moins de 16 ans", "Meno di 16", "Menos de 16"],
  "16–17 Jahre": ["16–17 years", "16–17 ans", "16–17 anni", "16–17 años"],
  "18–24 Jahre": ["18–24 years", "18–24 ans", "18–24 anni", "18–24 años"],
  "25–34 Jahre": ["25–34 years", "25–34 ans", "25–34 anni", "25–34 años"],
  "35–49 Jahre": ["35–49 years", "35–49 ans", "35–49 anni", "35–49 años"],
  "50+ Jahre": ["50+ years", "50 ans et plus", "50+ anni", "50+ años"],
  "Minderjährige sollten nur altersgerechte Angebote mit klarer Aufsicht und Schutzregeln des verantwortlichen Trägers nutzen. Die Plattform ersetzt keine erforderliche Einwilligung oder Betreuung.": [
    "Minors should only take part in age-appropriate activities with clear supervision and safeguarding rules set by the responsible organisation. The platform does not replace any required consent or supervision.",
    "Les mineurs ne devraient participer qu'à des activités adaptées à leur âge, avec une supervision claire et des règles de protection définies par l'organisme responsable. La plateforme ne remplace aucun consentement ni accompagnement requis.",
    "I minori dovrebbero partecipare solo ad attività adatte alla loro età, con supervisione chiara e regole di tutela definite dall'organizzazione responsabile. La piattaforma non sostituisce il consenso o la supervisione richiesti.",
    "Los menores solo deberían participar en actividades adecuadas a su edad, con supervisión clara y normas de protección de la entidad responsable. La plataforma no sustituye el consentimiento ni la supervisión necesarios."
  ],
  "Bei aktivierter Supabase-Authentifizierung kann eine E-Mail-Bestätigung erforderlich sein.": [
    "With Supabase authentication enabled, email confirmation may be required.",
    "Lorsque l'authentification Supabase est activée, une confirmation par e-mail peut être nécessaire.",
    "Con l'autenticazione Supabase attiva, potrebbe essere richiesta la conferma via e-mail.",
    "Con la autenticación de Supabase activada, puede ser necesaria la confirmación por correo electrónico."
  ],
  "Einmalig, ca. 2 Stunden": ["One-off, approx. 2 hours", "Ponctuel, environ 2 heures", "Una tantum, circa 2 ore", "Puntual, aprox. 2 horas"],
  "Einmalig, ca. 4 Stunden": ["One-off, approx. 4 hours", "Ponctuel, environ 4 heures", "Una tantum, circa 4 ore", "Puntual, aprox. 4 horas"],
  "Einmalig, 3–5 Stunden": ["One-off, 3–5 hours", "Ponctuel, 3 à 5 heures", "Una tantum, 3–5 ore", "Puntual, 3–5 horas"],
  "1 Stunde pro Woche": ["1 hour per week", "1 heure par semaine", "1 ora a settimana", "1 hora por semana"],
  "2 Stunden pro Woche": ["2 hours per week", "2 heures par semaine", "2 ore a settimana", "2 horas por semana"],
  "2–3 Stunden pro Woche": ["2–3 hours per week", "2 à 3 heures par semaine", "2–3 ore a settimana", "2–3 horas por semana"],
  "3–4 Stunden pro Woche": ["3–4 hours per week", "3 à 4 heures par semaine", "3–4 ore a settimana", "3–4 horas por semana"],
  "Flexibel nach Absprache": ["Flexible, by agreement", "Flexible selon accord", "Flessibile, da concordare", "Flexible, según acuerdo"],
  "Bilddatei hochladen (JPG, PNG oder WebP)": ["Upload image (JPG, PNG or WebP)", "Téléverser une image (JPG, PNG ou WebP)", "Carica immagine (JPG, PNG o WebP)", "Subir imagen (JPG, PNG o WebP)"],
  "Maximal 2 MB. Im Demo-Modus bleibt das Bild lokal in deinem Browser.": ["Maximum 2 MB. In demo mode, the image stays in your browser.", "2 Mo maximum. En mode démo, l'image reste dans ton navigateur.", "Massimo 2 MB. In modalità demo, l'immagine resta nel browser.", "Máximo 2 MB. En modo demo, la imagen permanece en tu navegador."],
  "Oder Bild-URL verwenden (optional)": ["Or use an image URL (optional)", "Ou utiliser une URL d'image (facultatif)", "Oppure usa un URL immagine (facoltativo)", "O utiliza una URL de imagen (opcional)"],
  "Dein Ehrenamtsangebot wurde veröffentlicht.": ["Your volunteering opportunity has been published.", "Ta mission bénévole a été publiée.", "La tua opportunità di volontariato è stata pubblicata.", "Tu oportunidad de voluntariado se ha publicado."],
  "Angebot konnte nicht erstellt werden.": ["The listing could not be created.", "La mission n'a pas pu être créée.", "Non è stato possibile creare l'annuncio.", "No se pudo crear la oferta."],
  "Hallo,": ["Hello,", "Bonjour,", "Ciao,", "Hola,"],
  "Hier ist noch Platz für deine erste Bewerbung.": ["There's room here for your first application.", "Ta première candidature trouvera sa place ici.", "Qui c'è spazio per la tua prima candidatura.", "Aquí hay espacio para tu primera solicitud."],
  "Entdecke Angebote und starte dein nächstes Engagement.": ["Explore opportunities and start your next volunteering activity.", "Découvre des missions et lance ta prochaine expérience bénévole.", "Scopri le opportunità e inizia la tua prossima attività.", "Descubre oportunidades y empieza tu próxima experiencia de voluntariado."],
  "Geleistete Stunden": ["Hours completed", "Heures effectuées", "Ore svolte", "Horas realizadas"],
  "Notiz (optional)": ["Note (optional)", "Note (facultatif)", "Nota (facoltativa)", "Nota (opcional)"],
  "Zur Bestätigung senden": ["Send for confirmation", "Envoyer pour validation", "Invia per conferma", "Enviar para confirmar"],
  "Stunden bestätigen": ["Confirm hours", "Confirmer les heures", "Conferma ore", "Confirmar horas"],
  "Reiche nach einem angenommenen Einsatz deine geleisteten Stunden ein. Der Anbieter bestätigt sie anschließend.": [
    "After an accepted activity, submit the hours you completed. The publisher will then confirm them.",
    "Après une mission acceptée, déclare les heures effectuées. L'organisateur les confirmera ensuite.",
    "Dopo un'attività accettata, invia le ore svolte. L'organizzatore le confermerà.",
    "Después de una actividad aceptada, envía las horas realizadas. La organización las confirmará."
  ],
  "Fair und nachvollziehbar:": ["Fair and transparent:", "Équitable et transparent :", "Equo e trasparente:", "Justo y transparente:"],
  "Du kannst dir selbst keine Punkte geben. Erst wenn der jeweilige Anbieter deine Stunden bestätigt, werden sie deinem Konto gutgeschrieben.": [
    "You cannot award yourself points. They are added to your account only after the relevant publisher confirms your hours.",
    "Tu ne peux pas t'attribuer de points. Ils sont crédités uniquement après validation de tes heures par l'organisateur concerné.",
    "Non puoi assegnarti punti da solo. Verranno accreditati solo dopo la conferma delle ore da parte dell'organizzatore.",
    "No puedes asignarte puntos. Solo se añadirán a tu cuenta cuando la organización confirme tus horas."
  ],
  "KLEINAMT ZEIGEN · ENGAGEMENT-NACHWEIS": ["MITWIRKLICH · VOLUNTEERING RECORD", "MITWIRKLICH · ATTESTATION D'ENGAGEMENT", "MITWIRKLICH · ATTESTATO DI VOLONTARIATO", "MITWIRKLICH · CERTIFICADO DE VOLUNTARIADO"],
  "Engagement,": ["Volunteering,", "Engagement,", "Volontariato,", "Voluntariado,"],
  "das zählt.": ["that counts.", "qui compte.", "che conta.", "que cuenta."],
  "Dieser Nachweis dokumentiert die auf der Plattform bestätigten ehrenamtlichen Tätigkeiten von": [
    "This record documents the volunteering activities confirmed on the platform by",
    "Cette attestation documente les activités bénévoles validées sur la plateforme par",
    "Questo attestato documenta le attività di volontariato confermate sulla piattaforma da",
    "Este certificado documenta las actividades de voluntariado confirmadas en la plataforma por"
  ],
  "mitwirklichzeigen.de · Plattform-Nachweis": ["mitwirklichzeigen.de · Platform record", "mitwirklichzeigen.de · Attestation de la plateforme", "mitwirklichzeigen.de · Attestato della piattaforma", "mitwirklichzeigen.de · Certificado de la plataforma"],
  "Administratorzugang": ["Administrator access", "Accès administrateur", "Accesso amministratore", "Acceso de administración"],
  "Angebote": ["Opportunities", "Missions", "Opportunità", "Oportunidades"],
  "Entfernen": ["Remove", "Supprimer", "Rimuovi", "Eliminar"],
  "Mitwirklich verbindet Menschen, die sich engagieren möchten, mit Vereinen, Initiativen und sozialen Projekten.": [
    "Mitwirklich connects people who want to volunteer with clubs, initiatives and social projects.",
    "Mitwirklich met en relation les personnes qui souhaitent s'engager avec des associations, des initiatives et des projets sociaux.",
    "Mitwirklich mette in contatto chi vuole fare volontariato con associazioni, iniziative e progetti sociali.",
    "Mitwirklich conecta a personas que quieren colaborar con asociaciones, iniciativas y proyectos sociales."
  ],
  "Durchsuche Angebote nach Ort, Kategorie, Fähigkeiten und Zeitaufwand. Mit einem Profil erhältst du Empfehlungen, die zu deinen Interessen passen.": [
    "Browse opportunities by location, category, skills and time commitment. With a profile, you'll get recommendations that match your interests.",
    "Recherche des missions par lieu, catégorie, compétences et temps requis. Avec un profil, tu recevras des recommandations adaptées à tes intérêts.",
    "Cerca opportunità per luogo, categoria, competenze e impegno richiesto. Con un profilo riceverai consigli in linea con i tuoi interessi.",
    "Busca oportunidades por ubicación, categoría, habilidades y dedicación. Con un perfil recibirás recomendaciones según tus intereses."
  ],
  "Schicke eine kurze Nachricht an den Anbieter. Deine privaten Kontaktdaten werden nicht öffentlich angezeigt. Der Anbieter kann deine Bewerbung annehmen oder ablehnen.": [
    "Send a short message to the publisher. Your private contact details are not public. The publisher can accept or decline your application.",
    "Envoie un court message à l'organisateur. Tes coordonnées privées ne sont pas publiques. L'organisateur peut accepter ou refuser ta candidature.",
    "Invia un breve messaggio all'organizzatore. I tuoi contatti privati non sono pubblici. L'organizzatore può accettare o rifiutare la candidatura.",
    "Envía un breve mensaje a la organización. Tus datos de contacto no son públicos. La organización puede aceptar o rechazar tu solicitud."
  ],
  "Stimme die Details direkt mit der Organisation ab. Gerade bei Minderjährigen sind geeignete Begleitung, Aufsicht und Schutzregeln des Trägers wichtig.": [
    "Agree on the details directly with the organisation. Appropriate support, supervision and safeguarding rules are especially important for minors.",
    "Mets-toi d'accord sur les détails directement avec l'organisation. Un accompagnement, une supervision et des règles de protection adaptés sont particulièrement importants pour les mineurs.",
    "Concorda i dettagli direttamente con l'organizzazione. Per i minori sono particolarmente importanti un accompagnamento adeguato, la supervisione e le regole di tutela.",
    "Acuerda los detalles directamente con la organización. Para los menores son especialmente importantes el acompañamiento, la supervisión y las normas de protección."
  ],
  "Nach deinem Einsatz trägst du die geleisteten Stunden ein. Der Anbieter überprüft deine Meldung. Erst danach erhältst du Punkte.": [
    "After your activity, enter the hours you completed. The publisher reviews your submission; points are awarded only afterwards.",
    "Après ta mission, indique les heures effectuées. L'organisateur vérifie ta déclaration ; les points ne sont attribués qu'ensuite.",
    "Dopo l'attività, inserisci le ore svolte. L'organizzatore verifica la segnalazione e solo dopo vengono assegnati i punti.",
    "Después de la actividad, introduce las horas realizadas. La organización revisa tu declaración y solo entonces se asignan los puntos."
  ],
  "Exportiere deine bestätigten Tätigkeiten als PDF-Nachweis. Das Dokument ist ein Plattform-Nachweis und kein amtliches Zeugnis.": [
    "Export your confirmed activities as a PDF record. This is a platform document, not an official certificate.",
    "Exporte tes activités confirmées sous forme d'attestation PDF. Ce document est une attestation de la plateforme, pas un certificat officiel.",
    "Esporta le attività confermate come attestato PDF. È un documento della piattaforma, non un certificato ufficiale.",
    "Exporta tus actividades confirmadas como certificado PDF. Es un documento de la plataforma, no un certificado oficial."
  ],
  "Vereinbare erste Treffen über den verantwortlichen Träger, teile keine sensiblen Daten öffentlich und melde problematische Angebote. Minderjährige sollten nur in altersgerechten, beaufsichtigten Rahmen teilnehmen.": [
    "Arrange first meetings through the responsible organisation, never share sensitive data publicly, and report suspicious listings. Minors should only participate in age-appropriate, supervised settings.",
    "Organise les premières rencontres par l'intermédiaire de l'organisme responsable, ne partage pas de données sensibles publiquement et signale les annonces problématiques. Les mineurs ne devraient participer qu'à des activités adaptées et encadrées.",
    "Organizza i primi incontri tramite l'ente responsabile, non condividere dati sensibili pubblicamente e segnala gli annunci problematici. I minori dovrebbero partecipare solo ad attività adatte e supervisionate.",
    "Organiza los primeros encuentros a través de la entidad responsable, no compartas datos sensibles públicamente y denuncia ofertas problemáticas. Los menores solo deberían participar en actividades adecuadas y supervisadas."
  ],
  "Ausstehend": ["Pending", "En attente", "In attesa", "Pendiente"],
  "Angenommen": ["Accepted", "Acceptée", "Accettata", "Aceptada"],
  "Abgelehnt": ["Rejected", "Refusée", "Rifiutata", "Rechazada"],
  "Abgeschlossen": ["Completed", "Terminée", "Completata", "Completada"],
  "Aktuell": ["Active", "Actif", "Attivo", "Activo"],
  "Details ansehen": ["View details", "Voir les détails", "Visualizza dettagli", "Ver detalles"],
  "Demo": ["Demo", "Démo", "Demo", "Demo"],
  "Schreibe {provider}, warum du dich für diese Tätigkeit interessierst.": [
    "Tell {provider} why you are interested in this role.",
    "Explique à {provider} pourquoi cette mission t'intéresse.",
    "Spiega a {provider} perché questa attività ti interessa.",
    "Explica a {provider} por qué te interesa esta actividad."
  ],
  "Sport": ["Sports","Sport","Sport","Deporte"],
  "Soziales": ["Social support","Actions sociales","Sociale","Acción social"],
  "Umwelt & Nachhaltigkeit": ["Environment & sustainability","Environnement et durabilité","Ambiente e sostenibilità","Medio ambiente y sostenibilidad"],
  "Bildung & Nachhilfe": ["Education & tutoring","Éducation et soutien scolaire","Istruzione e tutoraggio","Educación y apoyo escolar"],
  "Kultur & Veranstaltungen": ["Culture & events","Culture et événements","Cultura ed eventi","Cultura y eventos"],
  "Tiere": ["Animals","Animaux","Animali","Animales"],
  "Gesundheit & Pflege": ["Health & care","Santé et soins","Salute e assistenza","Salud y cuidados"],
  "Nachbarschaftshilfe": ["Neighbourhood support","Entraide de quartier","Aiuto di quartiere","Ayuda vecinal"],
  "Sonstiges": ["Other","Autre","Altro","Otros"],
  "Sportvereine & Bewegung": ["Sports clubs & activity","Clubs sportifs et activité","Associazioni sportive e movimento","Clubes deportivos y actividad"],
  "Menschen unterstützen": ["Supporting people","Aider les personnes","Aiutare le persone","Apoyar a las personas"],
  "Natur gemeinsam schützen": ["Protecting nature together","Protéger la nature ensemble","Proteggere la natura insieme","Proteger la naturaleza juntos"],
  "Wissen weitergeben": ["Sharing knowledge","Transmettre des connaissances","Condividere conoscenze","Compartir conocimientos"],
  "Kultur möglich machen": ["Making culture happen","Faire vivre la culture","Dare vita alla cultura","Hacer posible la cultura"],
  "Für Tiere da sein": ["Caring for animals","Prendre soin des animaux","Prendersi cura degli animali","Cuidar de los animales"],
  "Miteinander helfen": ["Helping each other","S'entraider","Aiutarsi a vicenda","Ayudarnos mutuamente"],
  "Direkt vor Ort": ["Right in your community","Près de chez toi","Vicino a te","En tu localidad"],
  "Deine Idee zählt": ["Your idea matters","Ton idée compte","La tua idea conta","Tu idea cuenta"],
  "Finde deinen Bereich": ["Find your area","Trouve ton domaine","Trova il tuo ambito","Encuentra tu ámbito"],
  "Was liegt dir am Herzen?": ["What matters to you?","Qu'est-ce qui te tient à cœur ?","Cosa ti sta a cuore?","¿Qué te importa?"],
  "Ob mit Menschen, Tieren oder in der Natur – finde eine Aufgabe, die zu dir passt.": ["Whether with people, animals or nature, find a role that suits you.","Avec des personnes, des animaux ou dans la nature, trouve une mission qui te correspond.","Con persone, animali o nella natura: trova un'attività adatta a te.","Con personas, animales o en la naturaleza: encuentra una tarea adecuada para ti."],
  "Für dich ausgewählt": ["Selected for you","Sélectionné pour toi","Selezionato per te","Seleccionado para ti"],
  "Aktuell & gefragt": ["Current & popular","À découvrir en ce moment","Attuali e richieste","Actuales y populares"],
  "Das könnte zu dir passen": ["This could suit you","Cela pourrait te correspondre","Potrebbe fare al caso tuo","Esto podría encajar contigo"],
  "Entdecke Möglichkeiten in deiner Nähe": ["Discover opportunities near you","Découvre des possibilités près de chez toi","Scopri opportunità vicino a te","Descubre oportunidades cerca de ti"],
  "Anhand deiner Interessen und Fähigkeiten sortiert.": ["Ranked based on your interests and skills.","Classé selon tes centres d'intérêt et tes compétences.","Ordinato in base ai tuoi interessi e alle tue competenze.","Ordenado según tus intereses y habilidades."],
  "Ein kleiner Einblick in die vielen Wege, sich einzubringen.": ["A glimpse at the many ways to get involved.","Un aperçu des nombreuses façons de s'engager.","Uno sguardo ai tanti modi per partecipare.","Un vistazo a las muchas formas de colaborar."],
  "Deine Angebote": ["Your opportunities","Tes missions","Le tue opportunità","Tus oportunidades"],
  "Verwalte deine Inserate und Bewerbungen.": ["Manage your listings and applications.","Gère tes annonces et tes candidatures.","Gestisci i tuoi annunci e le candidature.","Gestiona tus ofertas y solicitudes."],
  "Dein nächster Schritt": ["Your next step","Ta prochaine étape","Il tuo prossimo passo","Tu siguiente paso"],
  "Empfehlungen auf Basis deiner Interessen und Fähigkeiten.": ["Recommendations based on your interests and skills.","Des recommandations selon tes centres d'intérêt et tes compétences.","Consigli basati sui tuoi interessi e sulle tue competenze.","Recomendaciones basadas en tus intereses y habilidades."],
  "Meine Bewerbungen": ["My applications","Mes candidatures","Le mie candidature","Mis solicitudes"],
  "Deine Inserate": ["Your listings","Tes annonces","I tuoi annunci","Tus ofertas"],
  "Aktiviere, pausiere oder markiere deine Angebote als besetzt.": ["Activate, pause or mark your opportunities as filled.","Active, mets en pause ou marque tes missions comme pourvues.","Attiva, sospendi o contrassegna le opportunità come coperte.","Activa, pausa o marca tus ofertas como cubiertas."],
  "Eingegangene Bewerbungen": ["Received applications","Candidatures reçues","Candidature ricevute","Solicitudes recibidas"],
  "Sieh dir Nachrichten an und verwalte den Bewerbungsstatus.": ["Review messages and manage application status.","Consulte les messages et gère le statut des candidatures.","Controlla i messaggi e gestisci lo stato delle candidature.","Consulta los mensajes y gestiona el estado de las solicitudes."],
  "Punkte werden erst nach deiner Bestätigung gutgeschrieben.": ["Points are credited only after your confirmation.","Les points sont attribués uniquement après ta confirmation.","I punti vengono accreditati solo dopo la tua conferma.","Los puntos se asignan solo después de tu confirmación."],
  "Punkteverlauf": ["Points history","Historique des points","Storico punti","Historial de puntos"],
  "Eine Übersicht aller vom Anbieter bestätigten Stunden.": ["An overview of all hours confirmed by the publisher.","Un aperçu de toutes les heures confirmées par l'organisateur.","Un riepilogo di tutte le ore confermate dall'organizzatore.","Un resumen de todas las horas confirmadas por la organización."],
  "Gemeldete Inhalte": ["Reported content","Contenus signalés","Contenuti segnalati","Contenido denunciado"],
  "Alle Inserate": ["All listings","Toutes les annonces","Tutti gli annunci","Todas las ofertas"],
  "Aufgaben und Inserate verwalten": ["Manage roles and listings","Gérer les missions et les annonces","Gestisci attività e annunci","Gestionar puestos y ofertas"],
  "Alle Kategorien": ["All categories","Toutes les catégories","Tutte le categorie","Todas las categorías"],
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

export function currentLocale() {
  let language: Language = "de";
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === "en" || saved === "fr" || saved === "it" || saved === "es") language = saved;
  } catch { /* use German */ }
  return ({ de: "de-DE", en: "en-GB", fr: "fr-FR", it: "it-IT", es: "es-ES" } as const)[language];
}
