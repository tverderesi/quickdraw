import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { themeChange } from "theme-change";
import "../config/translation";
export default function ThemeChanger() {
  const { t } = useTranslation();
  useEffect(() => {
    themeChange(false);
  }, []);
  return (
    <div className="flex flex-col items-center  gap-2 ">
      <label
        htmlFor="theme-select"
        className="text-base font-semibold"
      >
        {t("theme.label")}
      </label>
      <select
        id="theme-select"
        data-choose-theme
        className="select select-bordered select-accent shadow-xl w-40 select-sm"
      >
        <option value="">{t("theme.default")}</option>
        <option value="dark">{t("theme.dark")}</option>
        <option value="cupcake">{t("theme.cupcake")}</option>
        <option value="bumblebee">{t("theme.bumblebee")}</option>
        <option value="emerald">{t("theme.emerald")}</option>
        <option value="corporate">{t("theme.corporate")}</option>
        <option value="synthwave">{t("theme.synthwave")}</option>
        <option value="retro">{t("theme.retro")}</option>
        <option value="cyberpunk">{t("theme.cyberpunk")}</option>
        <option value="valentine">{t("theme.valentine")}</option>
        <option value="halloween">{t("theme.halloween")}</option>
        <option value="garden">{t("theme.garden")}</option>
        <option value="forest">{t("theme.forest")}</option>
        <option value="aqua">{t("theme.aqua")}</option>
        <option value="lofi">{t("theme.lofi")}</option>
        <option value="pastel">{t("theme.pastel")}</option>
        <option value="fantasy">{t("theme.fantasy")}</option>
        <option value="wireframe">{t("theme.wireframe")}</option>
        <option value="black">{t("theme.black")}</option>
        <option value="luxury">{t("theme.luxury")}</option>
        <option value="dracula">{t("theme.dracula")}</option>
        <option value="cmyk">{t("theme.cmyk")}</option>
        <option value="autumn">{t("theme.autumn")}</option>
        <option value="business">{t("theme.business")}</option>
        <option value="acid">{t("theme.acid")}</option>
        <option value="lemonade">{t("theme.lemonade")}</option>
        <option value="night">{t("theme.night")}</option>
        <option value="coffee">{t("theme.coffee")}</option>
        <option value="winter">{t("theme.winter")}</option>
      </select>
    </div>
  );
}
