import { atom } from "recoil";

export const resultState = atom<Map<string, string>>({
  key: "resultState",
  default: new Map(),
});
