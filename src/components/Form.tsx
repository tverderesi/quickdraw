import { useTranslation } from "react-i18next";
import "../config/translation";
import { InputError } from "../state/errors/inputError";
import { useRef, useState } from "react";
import { useAddPeople } from "../state/hooks/useAddPeople";
import { useError } from "../state/hooks/useError";

export default function Form() {
  const { t } = useTranslation();
  const [name, setName] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const addList = useAddPeople();

  const error = useError();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    addList(name);
    setName("");
    inputRef.current?.focus();
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  return (
    <div className="flex flex-col items-center" data-testid="form-component">
      <h2 className="font-0 text-3xl font-medium p-5">{t("home.heading")}</h2>
      <form
        onSubmit={handleSubmit}
        className="w-100 flex flex-row gap-5 items-center justify-center"
      >
        <div className="relative">
          <input
            type="text"
            ref={inputRef}
            onChange={handleChange}
            aria-label={t("home.nameLabel")}
            placeholder={t("home.placeholder")}
            className="input input-primary input-bordered w-full pr-16"
          />
          <button
            disabled={!name}
            className="btn btn-secondary  absolute top-0 right-0 rounded-l-none shadow-lg"
          >
            {t("home.add")}
          </button>
        </div>
      </form>
      {error && (
        <div role="alert" className="alert alert-error shadow-lg w-96 m-5 fixed bottom-3 z-10 transition-all duration-300 ease-in-out">
          <div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="stroke-current flex-shrink-0 h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{t(error instanceof InputError && error.code === "duplicateName" ? "home.duplicateError" : "home.genericError")}</span>
          </div>
        </div>
      )}
    </div>
  );
}
