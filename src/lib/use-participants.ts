import { atom, useRecoilValue, useRecoilState, useResetRecoilState } from "recoil";

const peopleState = atom<string[]>({
  key: "peopleState",
  default: [],
});

export const usePeople = () => useRecoilValue(peopleState);
export const useParticipantState = () => useRecoilState(peopleState);
export const useResetParticipants = () => useResetRecoilState(peopleState);
