import { atom, useRecoilValue, useResetRecoilState, useSetRecoilState } from "recoil";
import { useLocation, useNavigate } from "react-router";
import { usePeople, useResetParticipants } from "../../../lib/use-participants";
import { draw } from "../entities/draw";

type DrawSession = {
  people: readonly string[];
  assignments: ReadonlyMap<string, string>;
};

const sessionState = atom<DrawSession | null>({
  key: "quickdraw/draw-session",
  default: null,
});

export function useCurrentDraw() {
  const people = usePeople();
  const session = useRecoilValue(sessionState);
  if (!session || session.people.length !== people.length ||
      session.people.some((person, index) => person !== people[index])) return null;
  return session;
}

export function useDrawAction() {
  const people = usePeople();
  const assign = useSetRecoilState(sessionState);
  const clearAssignments = useResetRecoilState(sessionState);
  const clearRoster = useResetParticipants();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isRestart = pathname === "/results";
  const disabled = people.length < 3;

  function run() {
    if (disabled) return;
    if (isRestart) {
      clearAssignments();
      clearRoster();
      navigate("/");
      return;
    }
    assign({ people: [...people], assignments: draw(people) });
    navigate("/results");
  }

  return { disabled, isRestart, run };
}
