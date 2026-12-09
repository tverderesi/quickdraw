import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { RecoilRoot } from "recoil";
import App from "../App";
import i18n from "../config/translation";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

function renderHome() {
  return render(<RecoilRoot><MemoryRouter initialEntries={["/"]}><App /></MemoryRouter></RecoilRoot>);
}

test("localizes participant entry, validation and draw navigation without changing the entered names", async () => {
  renderHome();
  const participants = screen.getByTestId("participants-component");
  const start = screen.getByRole("button", { name: "Start Draw! 🎉" });
  expect(start).toBeDisabled();

  await act(async () => {
    fireEvent.change(screen.getByRole("combobox", { name: "Language" }), { target: { value: "pt-BR" } });
  });
  expect(within(participants).getByText("Ainda não há participantes.")).toBeInTheDocument();
  const input = screen.getByRole("textbox", { name: "Nome da pessoa participante" });
  const addPerson = (name: string, label: string) => {
    fireEvent.change(input, { target: { value: name } });
    fireEvent.click(screen.getByRole("button", { name: label }));
  };

  addPerson("João", "Adicionar");
  addPerson("João", "Adicionar");
  expect(screen.getByRole("alert")).toHaveTextContent("Erro! Nome duplicado!");
  expect(input).toHaveFocus();

  await act(async () => {
    fireEvent.change(screen.getByRole("combobox", { name: "Idioma" }), { target: { value: "es" } });
  });
  expect(screen.getByRole("alert")).toHaveTextContent("¡Error! Nombre duplicado.");
  expect(within(participants).getAllByRole("listitem")).toHaveLength(1);
  expect(within(participants).getByText("João")).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Nombre de la persona participante" })).toBe(input);
  addPerson("Nina", "Añadir");
  addPerson("Tom", "Añadir");

  fireEvent.click(screen.getByRole("button", { name: "¡Iniciar sorteo! 🎉" }));
  expect(screen.getByRole("heading", { name: "Siguiente persona" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reiniciar" })).toBeInTheDocument();
  expect(localStorage.getItem("quickdraw.language")).toBe("es");

  fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
  expect(screen.getByText("Aún no hay participantes.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "¡Iniciar sorteo! 🎉" })).toBeDisabled();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
