export class ActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActionError";
  }
}

export function nowIso() {
  return new Date().toISOString();
}
