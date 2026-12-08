import { useEffect, useRef, useState } from "react";
import { usePeople } from "../../../state/hooks/usePeople";
import { useDrawResults } from "../../../state/hooks/useDrawResults";

const revealMs = 2000;

export function useReveal() {
  const people = usePeople();
  const results = useDrawResults();
  const [cursor, setCursor] = useState(0);
  const [revealed, setRevealed] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const index = Math.min(cursor, Math.max(0, people.length - 1));
  const participant = people[index];
  const canReveal = participant !== undefined && results.has(participant);

  function hide() {
    clearTimeout(timer.current);
    setRevealed(undefined);
  }

  function move(direction: -1 | 1) {
    hide();
    setCursor(Math.max(0, Math.min(people.length - 1, index + direction)));
  }

  function reveal() {
    if (!canReveal) return;
    clearTimeout(timer.current);
    setRevealed(participant);
    timer.current = setTimeout(() => setRevealed(undefined), revealMs);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    participant,
    recipient: canReveal && revealed === participant ? results.get(participant) : undefined,
    canReveal,
    canGoBack: index > 0,
    canGoForward: index < people.length - 1,
    move,
    reveal,
  };
}
