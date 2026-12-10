import { useEffect, useRef, useState } from "react";
import { useCurrentDraw } from "./use-draw-session";

const revealMs = 2000;

export function useReveal() {
  const session = useCurrentDraw();
  const people = session?.people ?? [];
  const [cursor, setCursor] = useState(0);
  const [revealed, setRevealed] = useState<{ participant: string; session: typeof session }>();
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const index = Math.min(cursor, Math.max(0, people.length - 1));
  const participant = people[index];
  const assignment = participant === undefined ? undefined : session?.assignments.get(participant);
  const canReveal = assignment !== undefined;

  function hide() {
    clearTimeout(timer.current);
    setRevealed(undefined);
  }

  function move(direction: -1 | 1) {
    hide();
    setCursor(Math.max(0, Math.min(people.length - 1, index + direction)));
  }

  function reveal() {
    if (!canReveal || participant === undefined) return;
    clearTimeout(timer.current);
    setRevealed({ participant, session });
    timer.current = setTimeout(() => setRevealed(undefined), revealMs);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    participant,
    recipient: revealed && revealed.participant === participant && revealed.session === session ? assignment : undefined,
    canReveal,
    canGoBack: index > 0,
    canGoForward: index < people.length - 1,
    move,
    reveal,
  };
}
