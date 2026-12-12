/*
 * Testimonialbank – technische instellingen van de pagina
 * Hier staan GEEN geheimen: het webadres van de Apps Script-koppeling is openbaar
 * en de Turnstile "site key" is bedoeld om openbaar te zijn.
 * De geheime Turnstile-sleutel staat alleen in Apps Script (Projectinstellingen → Scripteigenschappen).
 */
window.TB_CONFIG = {
  // Webadres van de Apps Script-web-app (eindigt op /exec). Leeg = voorbeeldmodus, er wordt niets opgeslagen.
  endpoint: "https://script.google.com/macros/s/AKfycbyFWkBE1A8ET3QsiGOIIHnVuTu-Mgq7iYbCa12-OyZoGkSh_3EW0Tmf_sHv4iZUbqey/exec",
  // Cloudflare Turnstile site key (openbaar). De geheime sleutel staat alleen in Apps Script.
  turnstileSiteKey: "0x4AAAAAAGsZMiBh8NlY1_cZ",
  // Contact voor privacyvragen
  privacyEmail: "angela@angelabruinedebruin.nl",
  formVersion: "2026-12-v1"
};
