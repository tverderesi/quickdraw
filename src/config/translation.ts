import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../translations/en.json";
import pt from "../translations/pt-BR.json";
import es from "../translations/es.json";

const key = "quickdraw.language";
function initialLanguage() {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "pt-BR" || saved === "en" || saved === "es") return saved;
  } catch { /* Optional user preference. */ }
  const browser = navigator.language.toLowerCase();
  return browser.startsWith("pt") ? "pt-BR" : browser.startsWith("es") ? "es" : "en";
}

void i18n.use(initReactI18next).init({
  lng: initialLanguage(), fallbackLng: "en", supportedLngs: ["en", "pt-BR", "es"],
  initImmediate: false, interpolation: { escapeValue: false },
  resources: { en: { translation: en }, "pt-BR": { translation: pt }, es: { translation: es } },
});

function syncDocumentLanguage() {
  document.documentElement.lang = i18n.resolvedLanguage ?? "en";
}

syncDocumentLanguage();

i18n.on("languageChanged", (language) => {
  syncDocumentLanguage();
  try { localStorage.setItem(key, language); } catch { /* Optional user preference. */ }
});

export default i18n;
