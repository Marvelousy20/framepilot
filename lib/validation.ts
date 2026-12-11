const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const runtimeBands = [
  { value: "under-8", label: "Under 8 minutes" },
  { value: "8-15", label: "8–15 minutes" },
  { value: "15-30", label: "15–30 minutes" },
  { value: "over-30", label: "Over 30 minutes" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export const scriptReadinessOptions = [
  { value: "approved", label: "Approved script" },
  { value: "draft", label: "Draft, not locked" },
  { value: "needs-support", label: "Script support needed" },
] as const;

export const voReadinessOptions = [
  { value: "recorded", label: "Voiceover recorded" },
  { value: "scheduled", label: "Voiceover scheduled" },
  { value: "not-yet", label: "Voiceover not recorded" },
] as const;

export const deliveryFormats = [
  { value: "1440", label: "2560×1440, 16:9, 30 fps, H.264 MP4" },
  { value: "1080", label: "1920×1080, 16:9, 30 fps, H.264 MP4" },
  { value: "2160", label: "3840×2160, 16:9, 30 fps, H.264 MP4" },
  { value: "agree", label: "To be agreed" },
] as const;

export const enquiryCategories = [
  { value: "product", label: "Product" },
  { value: "billing", label: "Billing" },
  { value: "support", label: "Support" },
  { value: "partnership", label: "Partnership" },
  { value: "other", label: "Other" },
] as const;

export type FieldErrors = Record<string, string>;

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function inList(value: string, options: readonly { value: string }[]) {
  return options.some((option) => option.value === value);
}

export type IntakeInput = {
  channelUrl: string;
  runtimeBand: string;
  desiredDate: string;
  scriptReadiness: string;
  voReadiness: string;
  projectGoal: string;
  deliveryFormat: string;
  name: string;
  email: string;
  context: string;
  scriptSupport: boolean;
  companyWebsite: string;
};

export function readIntake(formData: FormData): IntakeInput {
  return {
    channelUrl: clean(formData.get("channelUrl")),
    runtimeBand: clean(formData.get("runtimeBand")),
    desiredDate: clean(formData.get("desiredDate")),
    scriptReadiness: clean(formData.get("scriptReadiness")),
    voReadiness: clean(formData.get("voReadiness")),
    projectGoal: clean(formData.get("projectGoal")),
    deliveryFormat: clean(formData.get("deliveryFormat")),
    name: clean(formData.get("name")),
    email: clean(formData.get("email")).toLowerCase(),
    context: clean(formData.get("context")),
    scriptSupport: formData.get("scriptSupport") === "on",
    companyWebsite: clean(formData.get("companyWebsite")),
  };
}

export function validateIntake(input: IntakeInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.companyWebsite) errors.form = "This submission could not be accepted.";
  if (!isHttpUrl(input.channelUrl)) errors.channelUrl = "Enter a channel URL beginning with https://.";
  if (!inList(input.runtimeBand, runtimeBands)) errors.runtimeBand = "Choose a runtime band.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.desiredDate)) {
    errors.desiredDate = "Enter a desired delivery date.";
  }
  if (!inList(input.scriptReadiness, scriptReadinessOptions)) {
    errors.scriptReadiness = "Say how ready the script is.";
  }
  if (!inList(input.voReadiness, voReadinessOptions)) {
    errors.voReadiness = "Say how ready the voiceover is.";
  }
  if (input.projectGoal.length < 12 || input.projectGoal.length > 4000) {
    errors.projectGoal = "Describe the project in a sentence or two.";
  }
  if (!inList(input.deliveryFormat, deliveryFormats)) errors.deliveryFormat = "Choose a delivery format.";
  if (input.name.length < 2 || input.name.length > 120) errors.name = "Enter your name.";
  if (!emailPattern.test(input.email) || input.email.length > 200) errors.email = "Enter a valid email address.";
  if (input.context.length > 4000) errors.context = "Keep the extra context under 4,000 characters.";
  return errors;
}

export type ContactInput = {
  name: string;
  email: string;
  organisation: string;
  category: string;
  subject: string;
  message: string;
  companyWebsite: string;
};

export function readContact(formData: FormData): ContactInput {
  return {
    name: clean(formData.get("name")),
    email: clean(formData.get("email")).toLowerCase(),
    organisation: clean(formData.get("organisation")),
    category: clean(formData.get("category")),
    subject: clean(formData.get("subject")),
    message: clean(formData.get("message")),
    companyWebsite: clean(formData.get("companyWebsite")),
  };
}

export function validateContact(input: ContactInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.companyWebsite) errors.form = "This submission could not be accepted.";
  if (input.name.length < 2 || input.name.length > 120) errors.name = "Enter your name.";
  if (!emailPattern.test(input.email) || input.email.length > 200) errors.email = "Enter a valid email address.";
  if (input.organisation.length > 160) errors.organisation = "Keep the channel or company name shorter.";
  if (!inList(input.category, enquiryCategories)) errors.category = "Choose an enquiry category.";
  if (input.subject.length < 3 || input.subject.length > 180) errors.subject = "Enter a subject.";
  if (input.message.length < 12 || input.message.length > 5000) {
    errors.message = "Write a message of at least a sentence.";
  }
  return errors;
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function labelFor(options: readonly { value: string; label: string }[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
  companyWebsite: string;
};

export function readSignUp(formData: FormData): SignUpInput {
  return {
    name: clean(formData.get("name")),
    email: clean(formData.get("email")).toLowerCase(),
    password: typeof formData.get("password") === "string" ? String(formData.get("password")) : "",
    passwordConfirm: typeof formData.get("passwordConfirm") === "string" ? String(formData.get("passwordConfirm")) : "",
    companyWebsite: clean(formData.get("companyWebsite")),
  };
}

export function validateSignUp(input: SignUpInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.companyWebsite) errors.form = "This submission could not be accepted.";
  if (input.name.length < 2 || input.name.length > 80) errors.name = "Enter your name.";
  if (!emailPattern.test(input.email) || input.email.length > 200) errors.email = "Enter a valid email address.";
  if (input.password.length < 10 || input.password.length > 200) {
    errors.password = "Use a password of at least 10 characters.";
  }
  if (input.password !== input.passwordConfirm) errors.passwordConfirm = "Enter the same password again.";
  return errors;
}
