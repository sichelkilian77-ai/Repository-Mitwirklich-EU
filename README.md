# Mitwirklich

**Die digitale Plattform für Ehrenamt.** Ein responsiver Prototyp, der Menschen mit Vereinen, Initiativen und sozialen Projekten verbindet.

## Projektstatus

Die Anwendung enthält einen nutzbaren lokalen Demo-Modus und eine vorbereitete Supabase-Anbindung. Die Demo funktioniert ohne Zugangsdaten und verwendet Beispieldaten, die auf der Oberfläche als Demo gekennzeichnet sind. Bei konfiguriertem Supabase werden Authentifizierung, Profile, Inserate, Bewerbungen, Stundenmeldungen und die Anbieterbestätigung über PostgreSQL/RLS angebunden.

**Wichtig:** Das Repository ist ein schulischer Prototyp, keine fertig geprüfte Produktionsplattform. Vor einem öffentlichen Betrieb müssen unter anderem Datenschutz, Impressum, Minderjährigenschutz, Missbrauchsprozesse, Monitoring, Dateiuploads und die vollständige Löschfunktion fachlich und rechtlich geprüft werden.

## Funktionen im Prototyp

- Responsive Startseite, Kategorien und Angebotsübersicht.
- Stichwort-, Standort- und Kategorie-Suche sowie Filter nach Zeitaufwand.
- Angebotsdetails und Bewerbungen mit Nachricht und Status.
- Registrierung und Login mit Volunteer- und Provider-Rolle; E-Mail-Bestätigung mit verständlichem Status und Profilerstellung über einen Datenbank-Trigger.
- Demo-Modus mit lokaler Speicherung im Browser.
- Profile mit Interessen, Fähigkeiten, Erfahrungen und Verfügbarkeit.
- Regelbasiertes Matching mit erweiterbaren eigenen Interessen und Fähigkeiten, Synonymen, Freitext-Erfahrung und normalisierten Zeitangaben. Fehlende Profilangaben werden bei der Gewichtung nicht als Nicht-Treffer gewertet.
- Anbieter-Dashboard für Inserate, Bewerbungen und Stundenbestätigungen.
- Stundenmeldung durch Engagierte; Punkte werden erst nach Bestätigung durch den Anbieter gutgeschrieben.
- PDF-Export eines Engagement-Nachweises mit Stunden, Punkten, Tätigkeiten, Anbieter und Ausstellungsdatum.
- Meldefunktion und Admin-Oberfläche zur Moderation.
- Datenschutz- und Impressumsseiten als deutlich markierte Entwürfe.
- Sprachumschaltung (Deutsch, Englisch, Französisch, Italienisch, Spanisch) und Profilbilder.
- Privater Bewerbungschat, gegenseitige Bewertungen nach abgeschlossenen Einsätzen und Admin-Moderation.
- Öffentliche Cloud-Angebote ohne Anmeldung sowie automatische Aktualisierung geöffneter Browser.
- Die statischen Beispielangebote bleiben auch im Supabase-Modus als klar markierte Demo-Angebote sichtbar. Sie werden nicht in die Datenbank geschrieben und erlauben keine echten Bewerbungen.

## Technologien

- React 19, TypeScript, Vite
- Eigenes responsives CSS-Designsystem
- React Router
- Lucide React Icons
- Supabase Auth und PostgreSQL (optional)
- PostgreSQL Row Level Security und serverseitige RPC für die Stundenbestätigung
- jsPDF für PDF-Nachweise
- Vitest für Matching-Tests

## Voraussetzungen

- Node.js 20.19+ oder 22.12+
- npm
- Für den lokalen Demo-Modus keine weiteren Zugangsdaten.
- Für den Supabase-Modus ein Supabase-Projekt.

## Installation und Start

    cd mitwirklich
    npm install
    cp .env.example .env.local
    npm run dev

Vite zeigt anschließend die lokale Entwicklungsadresse an (standardmäßig http://localhost:5173).

Produktionsbuild und Vorschau:

    npm run build
    npm run preview

Tests (werden auch bei Pull Requests automatisch ausgeführt):

    npm test

## Demo-Modus

Wenn VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY leer sind, startet die Anwendung im Demo-Modus.

1. Öffne /registrieren.
2. Erstelle ein Konto als „Ich möchte helfen“ oder „Ich suche Hilfe“.
3. Im Demo-Modus kannst du dich anschließend mit den eingegebenen Zugangsdaten anmelden. Es wird keine E-Mail versendet und kein Passwort an einen Server übertragen.
4. Ein Anbieter-Konto kann Angebote erstellen, Bewerbungen annehmen/ablehnen und Stundenmeldungen bestätigen.
5. Als engagierte Person kannst du dich bewerben, nach Annahme Stunden einreichen und nach Anbieterbestätigung Punkte sammeln.
6. Die Daten bleiben im localStorage dieses Browsers. Ein Abmelden löscht keine Demo-Inserate mehr; andere Demo-Konten desselben Browsers können aktive Inserate sehen. Der Demo-Modus synchronisiert Daten nicht zwischen verschiedenen Geräten oder Browsern. „Demo“ gekennzeichnete Datensätze sind keine echten Einsätze und keine verifizierten Tätigkeiten. Zusätzliche Beispielangebote werden beim nächsten Laden ergänzt, ohne bereits gespeicherte lokale Inserate oder deren Status zu überschreiben.

Vorgefertigte Demo-Konten (im Demo-Modus ist jedes Passwort ausreichend):

| Rolle | E-Mail | Beispieldaten |
|---|---|---|
| Engagierte Person | mia@demo.mitwirklich.de | Mia Beispiel, Stuttgart, Interessen Fußball/Sport |
| Anbieter | verein@demo.mitwirklich.de | SV West Stuttgart |
| Administration | admin@demo.mitwirklich.de | Demo-Moderation |

**Präsentationsablauf:** Als Anbieter anmelden und im Anbieter-Dashboard die offene Stundenmeldung über 3 Stunden bestätigen. Danach abmelden, als Mia anmelden und den aktualisierten Punktestand unter „Meine Punkte“ zeigen. Alle vorgefertigten Datensätze bleiben Demo-Daten und sind keine echten Engagement-Nachweise.

Zum Zurücksetzen der Demo die Browserdaten für die lokale Anwendung löschen (Local Storage: mitwirklich-demo-v1, mitwirklich-user-v1 und mitwirklich-demo-users-v1).

### Demo-Rollen

Die Registrierung erzeugt Volunteer- oder Provider-Konten. Ein Admin-Konto wird bewusst nicht öffentlich registrierbar angeboten. Für lokale Vorführungen kann nach Registrierung in den DevTools der gespeicherte Profil-Datensatz angepasst werden. Das ist ausschließlich eine lokale Demo-Abkürzung und keinerlei Sicherheitsmechanismus.

## Supabase-Einrichtung

1. Erstelle ein neues Supabase-Projekt.
2. Öffne SQL Editor und führe die Migrationen in dieser Reihenfolge aus: `0001_init.sql`, `0002_security_hardening.sql`, `0003_profile_avatars_and_member_listings.sql`, `0004_public_listings_read_policy.sql`, `0005_messaging_reviews_moderation.sql`, `0006_auth_profile_bootstrap.sql` und `0007_data_api_grants.sql`.

Die dritte Migration ergänzt Profilbild-Uploads (Supabase-Storage-Bucket `profile-avatars`) und erlaubt auch Volunteer-Konten, eigene Ehrenamtspositionen zu veröffentlichen. Ohne diese Migration funktionieren diese beiden Supabase-Funktionen nicht. Die vierte Migration stellt sicher, dass aktive Inserate für alle Besucher und angemeldeten Mitglieder sichtbar sind. Die fünfte Migration erstellt private Bewerbungschats mit Teilnehmer-RLS sowie öffentliche, gegenseitige Verlässlichkeitsbewertungen für abgeschlossene Einsätze. Administratoren dürfen Bewertungen löschen; Inserate können sie weiterhin entfernen, ohne Bewerbungs- und Stundenhistorien zu löschen. Die sechste Migration legt Profile serverseitig beim Auth-Registrierungsvorgang an und ergänzt fehlende Profile für bereits angelegte Auth-Konten. Die siebte Migration vergibt die benötigten SQL-Tabellenrechte für die Supabase-Data-API; die vorhandenen RLS-Regeln begrenzen weiterhin jeden Datensatz-Zugriff. Die App lädt öffentliche Inserate auch ohne Anmeldung und aktualisiert Cloud-Inhalte in geöffneten Browsern regelmäßig.
3. Kopiere .env.example nach .env.local.
4. Trage Projekt-URL und den öffentlichen anon/publishable Key ein:

    VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY

5. Starte die Anwendung neu (npm run dev).

Die App überträgt die Profildaten als Auth-Metadaten an Supabase. Bei aktivierter E-Mail-Bestätigung wird das Konto zunächst angelegt, aber noch keine Sitzung erzeugt; die Oberfläche zeigt deshalb eine Bestätigungsmeldung und leitet nicht fälschlich ins Dashboard weiter. Das Profil wird durch Migration 0006 serverseitig angelegt. Nach Klick auf den Bestätigungslink kann sich die Person anmelden.

Für die GitHub-Pages-Adresse muss unter Authentication → URL Configuration die Site URL auf `https://sichelkilian77-ai.github.io/Repository-Mitwirklich-EU/` gesetzt und diese Adresse als Redirect URL erlaubt sein. Die Bestätigungsmail führt dann zurück zur Plattform.

Hinweis zum Supabase-Test-Mailversand: Der integrierte Maildienst ist kein regulärer Versanddienst. Er erlaubt standardmäßig nur 2 Auth-E-Mails pro Stunde für das gesamte Projekt und beschränkt Empfänger auf freigegebene Team-Adressen. Für echte externe Testadressen ist eigener SMTP-Versand nötig. Für eine geschlossene Schul-Demo kann „Confirm email“ vorübergehend deaktiviert werden; dadurch werden E-Mail-Adressen nicht verifiziert. Vor einem öffentlichen Start muss die Bestätigung wieder aktiviert und ein eigener Mailversand eingerichtet werden.

**Niemals** service_role- oder Secret-Keys in .env.local, Frontend-Code, GitHub oder Browsercode hinterlegen. Der Browser darf nur den öffentlichen anon/publishable Key verwenden.

### Datenbankstruktur

Die Migrationen erstellen:

- profiles, organizations
- listings
- applications
- submitted_hours, verified_points
- certificates
- reports, notifications
- application_messages (nur für Bewerber und zuständigen Anbieter lesbar)
- reviews (öffentliche Feed-Einträge; Erstellung nur durch Einsatzbeteiligte nach Abschluss)

RLS wird auf allen Tabellen aktiviert. Die RPC decide_submitted_hours sperrt die Stundenmeldung, prüft die Anbieterberechtigung, verhindert die Wiederverarbeitung und schreibt die Punktetransaktion atomar. Ein Unique Constraint auf verified_points.hours_submission_id schützt zusätzlich vor doppelter Gutschrift. Eine eigene Triggerregel verhindert, dass Nutzer sich selbst zum Admin ernennen.

### Admin-Konto einrichten

1. Zunächst regulär ein Konto im Supabase-Modus registrieren und anmelden.
2. Die eigene User-ID in Authentication → Users kopieren.
3. Als Projekt-Owner im SQL Editor ausführen (UUID ersetzen):

    update public.profiles
    set role = 'admin'
    where id = 'DEINE-AUTH-USER-UUID';

Die Rollenänderung erfolgt über den vertrauenswürdigen SQL-Editor. Die Client-RLS/Trigger verhindern eine Selbstbeförderung.

## Was vor einem echten Launch noch zu erledigen ist

- Den Bild-Upload vor Produktionsbetrieb zusätzlich mit Viren-/Inhaltsprüfung, moderierter Bildfreigabe und geeigneten Aufbewahrungsregeln absichern. Die Inseratmaske unterstützt Dateiupload (JPG/PNG/WebP, max. 2 MB) und Bild-URL. Im Demo-Modus wird die Datei lokal im Browser abgelegt; im Supabase-Modus wird sie in den vorbereiteten Storage-Bucket hochgeladen.
- Anbieterprofil und öffentliche Organisationsdarstellung ausbauen; Kontaktdaten müssen über einen kontrollierten Prozess freigegeben werden.
- Vollständige Löschung von Auth-User und abhängigen Daten über eine geschützte Supabase Edge Function implementieren. Im Supabase-Modus verweigert die UI die scheinbare Kontolöschung bewusst, statt Erfolg vorzutäuschen.
- Zertifikatsmetadaten serverseitig aus verified_points erzeugen und als nachvollziehbare Zertifikats-ID speichern. Der PDF-Export dieses Prototyps wird clientseitig aus bestätigten Stundenmeldungen erstellt.
- E-Mail-/Push-Benachrichtigungen ergänzen; der direkte Bewerbungschat ist als In-App-Funktion vorhanden.
- Suche um echte Geokoordinaten/Entfernungen und Zeitfenster erweitern. Der Prototyp filtert derzeit nach Ortsnamen und Zeitaufwand.
- Adminfunktionen für Nutzer-/Anbieterverwaltung und auffällige Punktevergaben vervollständigen; die grundlegende Inserat- und Bewertungsmoderation ist vorhanden.
- Altersgerechte Schutz- und Einwilligungsprozesse, Sicherheitskonzept für persönliche Treffen, Nutzungsbedingungen und Datenschutzhinweise mit Fachleuten prüfen.
- Vor Produktionsbetrieb Datenbank-RLS, Storage-Policies, Auth-Flows und Missbrauchsschutz mit unabhängigen Tests überprüfen.

## Datenschutz und Demo-Daten

Die Beispielangebote sind deutlich mit „Demo“ gekennzeichnet und begründen keine echten Punkte. Private Kontakt-E-Mail-Adressen werden auf Angebotskarten und Detailseiten nicht ausgegeben. Die Registrierung fragt nur eine Altersgruppe ab. Minderjährige benötigen in der Praxis besondere Schutz- und Aufsichtsprozesse; der Prototyp ersetzt weder das Schutzkonzept des Trägers noch erforderliche Einwilligungen.

Rechtliche Seiten (/datenschutz, /impressum) sind Entwürfe mit Platzhaltern und nicht veröffentlichungsfertig.

## Ordnerstruktur

    mitwirklich/
    ├── src/
    │   ├── components/       # Layout, Listing-Karten, Toasts
    │   ├── context/          # Plattformzustand und Aktionen
    │   ├── data/             # ausdrücklich gekennzeichnete Demo-Daten
    │   ├── lib/              # Supabase-Client und Matching
    │   ├── App.tsx           # Seiten und Routen
    │   ├── types.ts
    │   └── index.css
    ├── supabase/
    │   └── migrations/
    ├── .env.example
    ├── package.json
    └── vite.config.ts
