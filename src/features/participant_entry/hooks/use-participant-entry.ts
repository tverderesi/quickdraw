import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useParticipantState } from "../../../lib/use-participants";

export function useParticipantEntryController() {
  const [people, setPeople] = useParticipantState();
  const [name, setName] = useState("");
  const [error, setError] = useState<"duplicate" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name) return;

    if (people.includes(name)) {
      setError("duplicate");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setError(null), 5000);
    } else {
      setPeople((current) => current.includes(name) ? current : [...current, name]);
    }

    setName("");
    inputRef.current?.focus();
  }

  return { people, name, setName, error, inputRef, submit };
}
