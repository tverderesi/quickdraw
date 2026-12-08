import { useTranslation } from "react-i18next";
import "../config/translation";

export default function LanguageSelect() {
  const { t, i18n } = useTranslation();
  return (
    <label className="mx-auto mt-2 flex items-center gap-2 text-sm">
      {t("common.language")}
      <select
        value={i18n.resolvedLanguage}
        className="select select-sm select-bordered"
        onChange={(event) => void i18n.changeLanguage(event.target.value)}
      >
        <option value="en" lang="en">English</option>
        <option value="pt-BR" lang="pt-BR">Português (Brasil)</option>
        <option value="es" lang="es">Español</option>
      </select>
    </label>
  );
}
