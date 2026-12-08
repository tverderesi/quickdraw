import { act, fireEvent, render, screen } from "@testing-library/react";
import { RecoilRoot } from "recoil";
import { usePeople } from "../state/hooks/usePeople";
import { useDrawResults } from "../state/hooks/useDrawResults";
import Draw from "./Draw";
import i18n from "../config/translation";

jest.mock("../state/hooks/usePeople", () => ({
  usePeople: jest.fn(),
}));

jest.mock("../state/hooks/useDrawResults", () => ({
  useDrawResults: jest.fn(),
}));

describe("on the draw page", () => {
  const participants = [
    "Anne",
    "Catherine",
    "Jackson",
    "July",
    "Joseph",
    "Nathalia",
  ];
  const results = new Map([
    ["Anne", "Joseph"],
    ["Catherine", "July"],
    ["Jackson", "Nathalia"],
    ["July", "Anne"],
    ["Joseph", "Catherine"],
    ["Nathalia", "Jackson"],
  ]);

  beforeEach(async () => {
    await i18n.changeLanguage("en");
    (usePeople as jest.Mock).mockReturnValue(participants);
    (useDrawResults as jest.Mock).mockReturnValue(results);
  });

  test("the Secret Santa is displayed when requested", () => {
    render(
      <RecoilRoot>
        <Draw />
      </RecoilRoot>
    );

    const button = screen.getByRole("button", { name: "Draw" });
    fireEvent.click(button);

    const secretSanta = screen.getByRole("alert");
    expect(secretSanta).toHaveTextContent("Your secret santa is Joseph!");
  });

  test("keeps a reveal private when switching participants and hides it on timeout", () => {
    jest.useFakeTimers();
    try {
      render(<RecoilRoot><Draw /></RecoilRoot>);
      fireEvent.click(screen.getByRole("button", { name: "Draw" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Joseph");
      fireEvent.click(screen.getByRole("button", { name: "Next participant" }));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByText("Catherine")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Draw" }));
      expect(screen.getByRole("alert")).toHaveTextContent("July");
      act(() => jest.advanceTimersByTime(2000));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  test("changes the accessible controls and reveal to Portuguese and Spanish", async () => {
    render(<RecoilRoot><Draw /></RecoilRoot>);
    await act(() => i18n.changeLanguage("pt-BR"));
    fireEvent.click(screen.getByRole("button", { name: "Revelar" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Seu amigo secreto é Joseph!");
    await act(() => i18n.changeLanguage("es"));
    expect(screen.getByRole("heading", { name: "Siguiente persona" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Tu amigo invisible es Joseph!");
    expect(localStorage.getItem("quickdraw.language")).toBe("es");
  });
});
