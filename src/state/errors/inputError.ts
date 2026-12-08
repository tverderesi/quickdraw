export class InputError extends Error {
  constructor(public readonly code: "duplicateName") {
    super(code);
    this.name = "InputError";
  }
}
