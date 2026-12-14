type AuthAction = "login" | "register";

type AuthErrorShape = {
  message?: unknown;
  code?: unknown;
  status?: unknown;
};

export function getAuthErrorMessage(error: unknown, action: AuthAction): string {
  const value = (error && typeof error === "object" ? error : {}) as AuthErrorShape;
  const message = typeof value.message === "string" ? value.message : "";
  const code = typeof value.code === "string" ? value.code.toLowerCase() : "";
  const detail = message.toLowerCase();
  const status = typeof value.status === "number" ? value.status : 0;

  if (
    code === "over_email_send_rate_limit" ||
    status === 429 ||
    /email.{0,30}(rate limit|too many|rate exceeded)|rate limit.{0,30}email/.test(detail)
  ) {
    return "Supabase hat das E-Mail-Versandlimit erreicht. Das Limit gilt projektweit. Bitte starte keine weiteren Versuche, bis es zurückgesetzt wurde. Für zuverlässige Registrierungen muss ein eigener SMTP-Mailversand in Supabase eingerichtet werden.";
  }

  if (code === "user_already_exists" || /user already registered|already exists/.test(detail)) {
    return "Für diese E-Mail-Adresse existiert bereits ein Konto. Melde dich an oder nutze die Passwort-Zurücksetzung.";
  }

  if (code === "email_not_confirmed" || detail.includes("email not confirmed")) {
    return "Deine E-Mail-Adresse ist noch nicht bestätigt. Öffne den Bestätigungslink aus deinem Postfach und melde dich anschließend erneut an.";
  }

  if (code === "invalid_credentials" || detail.includes("invalid login credentials")) {
    return "E-Mail-Adresse oder Passwort ist nicht korrekt. Prüfe deine Eingaben oder setze dein Passwort zurück.";
  }

  if (code === "weak_password" || detail.includes("password should be")) {
    return "Das Passwort erfüllt die Supabase-Sicherheitsanforderungen nicht. Verwende ein längeres Passwort.";
  }

  if (detail.includes("database error saving new user")) {
    return "Supabase konnte das Profil beim Registrieren nicht anlegen. Prüfe, ob die Datenbank-Migration 0006 erfolgreich ausgeführt wurde.";
  }

  if (detail.includes("failed to fetch") || detail.includes("network")) {
    return "Der Supabase-Server ist gerade nicht erreichbar. Prüfe deine Internetverbindung und die Supabase-Projektkonfiguration.";
  }

  if (message.trim()) {
    return `${action === "register" ? "Registrierung" : "Anmeldung"} fehlgeschlagen: ${message}`;
  }
  return action === "register"
    ? "Registrierung fehlgeschlagen. Supabase hat keinen genaueren Fehler zurückgegeben."
    : "Anmeldung fehlgeschlagen. Supabase hat keinen genaueren Fehler zurückgegeben.";
}
