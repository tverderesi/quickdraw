import { useSetRecoilState } from "recoil";
import { resultState } from "../atoms";
import { draw } from "../../util/draw";
import { usePeople } from "../../lib/use-participants";

export const useDrawer = () => {
  const participants = usePeople();
  const setResult = useSetRecoilState(resultState);
  return () => {
    const result = draw(participants);
    setResult(result);
  };
};
