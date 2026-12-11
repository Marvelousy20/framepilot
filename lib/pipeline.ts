/** Stages that require a provider. None are connected, so none of these run. */
export type Unavailable = { ok: false; reason: "not-connected" };

export function runResearch(): Unavailable {
  return { ok: false, reason: "not-connected" };
}

export function runNarration(): Unavailable {
  return { ok: false, reason: "not-connected" };
}

export function runAssembly(): Unavailable {
  return { ok: false, reason: "not-connected" };
}

export function runRender(): Unavailable {
  return { ok: false, reason: "not-connected" };
}
