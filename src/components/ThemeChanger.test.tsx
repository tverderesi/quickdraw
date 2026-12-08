import { act, render, fireEvent, screen } from "@testing-library/react";
import ThemeChanger from "./ThemeChanger";
import i18n from "../config/translation";

describe("ThemeChanger", () => {
  beforeEach(async () => {
    // Clear local storage before each test
    window.localStorage.clear();
    await i18n.changeLanguage("en");
  });

  it("should render the theme changer correctly", () => {
    render(<ThemeChanger />);
    const themeSelect = screen.getByLabelText("Theme");
    expect(themeSelect).toBeInTheDocument();
  });

  it("should change the theme when a new option is selected and store the theme value in local storage", () => {
    render(<ThemeChanger />);
    const themeSelect = screen.getByLabelText("Theme");

    fireEvent.change(themeSelect, { target: { value: "dark" } });

    // Assert the theme value is stored in local storage
    expect(localStorage.getItem("theme")).toBe("dark");
  });
  it("changes the document language and translated labels without resetting the chosen theme", async () => {
    render(<ThemeChanger />);
    const themeSelect = screen.getByRole("combobox", { name: "Theme" });
    fireEvent.change(themeSelect, { target: { value: "dark" } });

    for (const { locale, dark } of [
      { locale: "pt-BR", dark: "Escuro" },
      { locale: "es", dark: "Oscuro" },
    ]) {
      await act(async () => { await i18n.changeLanguage(locale); });
      expect(document.documentElement).toHaveAttribute("lang", locale);
      expect(screen.getByRole("combobox", { name: "Tema" })).toBe(themeSelect);
      expect(screen.getByRole("option", { name: dark })).toBeInTheDocument();
      expect(themeSelect).toHaveValue("dark");
      expect(localStorage.getItem("theme")).toBe("dark");
    }
  });
});
