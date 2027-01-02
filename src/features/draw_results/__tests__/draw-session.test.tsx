import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import { RecoilRoot } from "recoil";
import App from "../../../App";
import i18n from "../../../config/translation";

const names = ["Fixture Rey", "Fixture Ren", "Fixture Sol"];

function HistoryControls() {
  const navigate = useNavigate();
  return (
    <>
      <button onClick={() => navigate(-1)}>Test Back</button>
      <button onClick={() => navigate(1)}>Test Forward</button>
    </>
  );
}

function open(path = "/") {
  return render(
    <RecoilRoot>
      <MemoryRouter initialEntries={[path]}>
        <HistoryControls />
        <App />
      </MemoryRouter>
    </RecoilRoot>
  );
}

function add(name: string) {
  fireEvent.change(screen.getByRole("textbox", { name: "Participant name" }), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

test("history keeps an unchanged draw but never restores a visible reveal", () => {
  open();
  names.forEach(add);
  click("Start Draw! 🎉");
  click("Draw");
  const assignment = screen.getByRole("alert").textContent;
  expect(assignment).not.toContain(names[0]);

  click("Test Back");
  click("Test Forward");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  click("Draw");
  expect(screen.getByRole("alert").textContent).toBe(assignment);

  click("Test Back");
  add("Fixture Changed");
  click("Test Forward");
  expect(screen.getByRole("button", { name: "Draw" })).toBeDisabled();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("restart clears the roster and history cannot recover the previous draw", () => {
  const page = open();
  names.forEach(add);
  click("Start Draw! 🎉");
  click("Draw");
  expect(screen.getByRole("alert")).toBeInTheDocument();

  click("Restart");
  expect(screen.getByText("No participants yet.")).toBeInTheDocument();
  click("Test Back");
  expect(screen.getByRole("button", { name: "Draw" })).toBeDisabled();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  names.forEach((name) => expect(screen.queryByText(name)).not.toBeInTheDocument());

  const saved = [localStorage, sessionStorage].flatMap((storage) =>
    Object.keys(storage).map((key) => key + ":" + storage.getItem(key))
  ).join("\n");
  names.forEach((name) => expect(saved).not.toContain(name));
  page.unmount();
  open("/results");
  expect(screen.getByRole("button", { name: "Draw" })).toBeDisabled();
});

test("a live assignment still expires after two seconds", () => {
  jest.useFakeTimers();
  try {
    open();
    names.forEach(add);
    click("Start Draw! 🎉");
    click("Draw");
    act(() => jest.advanceTimersByTime(1999));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

test("minimum roster, every participant, and a restarted reveal clock without stale disclosure", () => {
  jest.useFakeTimers();
  try {
    open();
    expect(screen.getByRole("button", { name: "Start Draw! 🎉" })).toBeDisabled();
    names.slice(0, 2).forEach(add);
    expect(screen.getByRole("button", { name: "Start Draw! 🎉" })).toBeDisabled();
    add(names[2]);
    click("Start Draw! 🎉");
    expect(screen.getByRole("button", { name: "Previous participant" })).toBeDisabled();
    const recipients: string[] = [];
    for (let index = 0; index < names.length; index++) {
      click("Draw");
      const alert = screen.getByRole("alert");
      const recipient = names.find((name) => alert.textContent?.includes(name));
      expect(recipient).toBeDefined();
      expect(recipient).not.toBe(names[index]);
      recipients.push(recipient!);
      act(() => jest.advanceTimersByTime(1000));
      click("Draw");
      act(() => jest.advanceTimersByTime(1000));
      expect(screen.getByRole("alert")).toHaveTextContent(recipient!);
      if (index < names.length - 1) {
        click("Next participant");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      }
    }
    expect([...recipients].sort()).toEqual([...names].sort());
    expect(screen.getByRole("button", { name: "Next participant" })).toBeDisabled();
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});
