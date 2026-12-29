/* =====================================================================
   App configuration — loaded before data.js and app.js.
   Edit these values to rebrand the trainer for your own context.
   ===================================================================== */
window.APP_CONFIG = {
  appName: "Field Agent",
  environmentName: "Workplace",
  defaultLang: "id", // UI language — "id" (Bahasa Indonesia) or "en"; users switch it in "⚙ Settings & Data"
  subject: "English Trainer",
  analytics: {
    // Visitor ping endpoint served by server.js.
    // Set to null to disable (e.g. pure offline/file:// use).
    endpoint: "/api/visit"
  }
};
