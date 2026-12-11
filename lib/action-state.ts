export type ActionState = {
  status: "idle" | "error" | "success";
  formError?: string;
  message?: string;
  reference?: string;
  duplicate?: boolean;
  errors?: Record<string, string>;
};

export const idleState: ActionState = { status: "idle" };
