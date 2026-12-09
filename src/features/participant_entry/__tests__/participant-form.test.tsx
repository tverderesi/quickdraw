import { act, fireEvent, render, screen } from "@testing-library/react";
import { RecoilRoot } from "recoil";
import "../../../config/translation";
import { ParticipantEntryProvider, ParticipantForm } from "..";

describe("Form", () => {
  test("should disable the button when the input is empty", () => {
    render(
      <RecoilRoot>
        <ParticipantEntryProvider><ParticipantForm /></ParticipantEntryProvider>
      </RecoilRoot>
    );

    // Find the input element
    const input = screen.getByPlaceholderText("Add a participant");
    // Find the button element
    const addButton = screen.getByText("Add");

    // Ensure the input element is in the document
    expect(input).toBeInTheDocument();
    // Ensure the button element is disabled
    expect(addButton).toBeDisabled();
  });

  test("should add a participant if there is a filled name", () => {
    render(
      <RecoilRoot>
        <ParticipantEntryProvider><ParticipantForm /></ParticipantEntryProvider>
      </RecoilRoot>
    );

    // Find the input element
    const input = screen.getByPlaceholderText("Add a participant");
    // Find the button element
    const addButton = screen.getByText("Add");

    // Enter a name in the input
    fireEvent.change(input, {
      target: {
        value: "John Doe",
      },
    });

    // Click the add button
    fireEvent.click(addButton);

    // Ensure the input field still has focus
    expect(input).toHaveFocus();
    // Ensure the input field is empty
    expect(input).toHaveValue("");
  });

  test("should not add duplicate names to the list", () => {
    render(
      <RecoilRoot>
        <ParticipantEntryProvider><ParticipantForm /></ParticipantEntryProvider>
      </RecoilRoot>
    );

    // Find the input element
    const input = screen.getByPlaceholderText("Add a participant");
    // Find the button element
    const addButton = screen.getByText("Add");

    // Enter a name in the input
    fireEvent.change(input, {
      target: {
        value: "John Doe",
      },
    });

    // Click the add button
    fireEvent.click(addButton);

    // Enter the same name again in the input
    fireEvent.change(input, {
      target: {
        value: "John Doe",
      },
    });

    // Click the add button
    fireEvent.click(addButton);

    // Ensure the error message is displayed
    const errorMessageElement = screen.getByText(
      "Error! Duplicate name!"
    );
    expect(errorMessageElement).toBeInTheDocument();
  });

  test("keeps duplicate feedback visible for five seconds from the latest duplicate", () => {
    jest.useFakeTimers();
    try {
      render(
        <RecoilRoot>
          <ParticipantEntryProvider><ParticipantForm /></ParticipantEntryProvider>
        </RecoilRoot>
      );
      const input = screen.getByPlaceholderText("Add a participant");
      const submitName = () => {
        fireEvent.change(input, { target: { value: "John Doe" } });
        fireEvent.click(screen.getByRole("button", { name: "Add" }));
      };
      submitName();
      submitName();
      act(() => jest.advanceTimersByTime(3000));
      submitName();
      act(() => jest.advanceTimersByTime(2000));
      expect(screen.getByRole("alert")).toHaveTextContent("Error! Duplicate name!");
      act(() => jest.advanceTimersByTime(3000));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });
});
