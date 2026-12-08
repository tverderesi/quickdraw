import { RevealPanel } from "../components/reveal-panel";
import { ResultsProvider } from "../store";

export default function DrawPage() {
  return <ResultsProvider><RevealPanel /></ResultsProvider>;
}
