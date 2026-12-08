import { useTranslation } from "react-i18next";
import OouiArrowPreviousLtr from "../../../components/Assets/OouiArrowPreviousLtr";
import OouiArrowNextLtr from "../../../components/Assets/OouiArrowNextLtr";
import "../../../config/translation";
import { useResults } from "../store";

export function RevealPanel() {
  const { participant, recipient, canReveal, canGoBack, canGoForward, move, reveal } = useResults();
  const { t, i18n } = useTranslation();
  return (
    <section className="relative card py-6 px-3 bg-info shadow-2xl shadow-neutral m-5 lg:m-10 text-info-content h-[calc(100vh-17.5rem)] " lang={i18n.resolvedLanguage}>
      <h2 className="text-5xl text-center w-full">{t("results.heading")}</h2>
      <button
        disabled={!canGoBack}
        aria-label={t("results.previous")}
        onClick={() => move(-1)}
        className="btn btn-square btn-secondary text-3xl absolute left-5 transition-all duration-200 ease-in-out"
      >
        <OouiArrowPreviousLtr />
      </button>
      <button
        disabled={!canGoForward}
        aria-label={t("results.next")}
        onClick={() => move(1)}
        className="btn btn-square btn-secondary text-3xl absolute right-5 transition-all duration-200 ease-in-out"
      >
        <OouiArrowNextLtr />
      </button>
      <p className="text-7xl font-semibold w-full text-center py-10">
        {participant}
      </p>

      <button onClick={reveal} disabled={!canReveal} className="btn btn-xl mx-auto">
        {t("results.reveal")}
      </button>

      <label className="mx-auto mt-2 flex items-center gap-2 text-sm">
        {t("results.language")}
        <select value={i18n.resolvedLanguage} className="select select-sm select-bordered"
          onChange={(event) => void i18n.changeLanguage(event.target.value)}>
          <option value="en" lang="en">English</option>
          <option value="pt-BR" lang="pt-BR">Português (Brasil)</option>
          <option value="es" lang="es">Español</option>
        </select>
      </label>

      {recipient && (
        <div className="flex flex-row items-center justify-center">
          <div
            className="alert alert-warning shadow-lg w-96 m-5 absolute bottom-3 z-10 transition-all duration-300 ease-in-out"
            role="alert"
          >
            <div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="stroke-current flex-shrink-0 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-2xl w-full text-center">
                {t("results.recipientPrefix")}
                <span className="font-bold">{recipient}</span>{t("results.recipientSuffix")}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
