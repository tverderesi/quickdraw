import { useTranslation } from "react-i18next";
import "../config/translation";
import { useDrawAction } from "../features/draw_results";
import ThemeChanger from "./ThemeChanger";
export default function Footer() {
  const { t } = useTranslation();
  const { disabled, isRestart, run } = useDrawAction();

  return (
    <footer
      data-testid="header-component"
      className="footer absolute bottom-0 h-24 bg-base-300 shadow-neg-xl  w-full pb-5"
    >
      <div className="flex flex-row items-end px-5 w-full h-full justify-between">
        <ThemeChanger />
        <button
          className="btn btn-primary"
          disabled={disabled}
          onClick={run}
        >
          {t(isRestart ? "actions.restart" : "actions.start")}
        </button>
      </div>
    </footer>
  );
}
