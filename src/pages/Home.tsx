import { useTranslation } from "react-i18next";
import LanguageSelect from "../components/language-select";
import Form from "../components/Form";
import Participants from "../components/Participants";
export default function Home() {
  const { i18n } = useTranslation();
  return (
    <main lang={i18n.resolvedLanguage} className="border-1 border-y border-accent/50 shadow-inner h-[calc(100vh-12rem)] overflow-y-scroll">
      <Form />
      <div className="flex justify-center">
        <LanguageSelect />
      </div>
      <Participants />
    </main>
  );
}
