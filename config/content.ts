import { brand } from "./brand";
import { billingConfig, notInThisRelease, sharedWorkspace } from "./plans";

export const problems = [
  ["Script", "Written in a document the timeline cannot see."],
  ["Voiceover", "Sent as an audio file with no locked relationship to the words."],
  ["Footage", "Links kept in a spreadsheet that drifts when the opening changes."],
  ["Instructions", "Passed in a message, with no timecode and no version."],
] as const;

export const capabilities = [
  {
    index: "01",
    title: "A project for each video",
    body: "Open a project and keep the script, voiceover, visual plan, footage, editing notes and reviews together.",
  },
  {
    index: "02",
    title: "A script with versions",
    body: "Paste the script. Lock the version the edit should follow. A revision copies that text into a new version and leaves the earlier one in place.",
  },
  {
    index: "03",
    title: "A voiceover file on that script",
    body: "Upload the recorded narration. It is stored against the locked script. This release does not transcribe it or write word timings.",
  },
  {
    index: "04",
    title: "A visual guide you edit",
    body: "Each beat is a row: in and out, the words it covers, the shot, the duration, the instruction, and the asset you selected. You write and change the row.",
  },
  {
    index: "05",
    title: "Footage with a source note",
    body: "Upload a file or save a link. Record the provider and the terms you were given. A duplicate file is flagged by its hash. A source note is not permission to use the shot.",
  },
  {
    index: "06",
    title: "An editor on the same project",
    body: "Invite an editor. They see the script, narration, guide and footage for that project, and they upload the cut they made in their own editing software.",
  },
  {
    index: "07",
    title: "Review on the cut that was uploaded",
    body: "Leave a note at a timecode. It stays on that version. A later cut can record how the note was resolved. Approve the exact version you mean.",
  },
] as const;

export const howItWorks = [
  {
    index: "01",
    title: "Create a project",
    body: "Name the video. The project is the place its script, voiceover, guide, footage and review will live.",
  },
  {
    index: "02",
    title: "Add the script",
    body: "Paste the words. Lock a version when those are the words the edit should follow.",
  },
  {
    index: "03",
    title: "Upload the voiceover",
    body: "Attach the recording to that script version. Without the file, timings on the guide stay provisional. The app does not align words to audio.",
  },
  {
    index: "04",
    title: "Write the visual plan",
    body: "Add a row for each beat. Set the start and end, the narration excerpt, the shot, and the instruction for the editor. Change any row yourself.",
  },
  {
    index: "05",
    title: "Organise the footage",
    body: "Add the files and links you will actually use. Keep the source and the stated terms on the asset. Choose what goes on a row. Nothing here clears a licence.",
  },
  {
    index: "06",
    title: "Invite the editor",
    body: "Add the person who cuts. They work in the software they already use. The workspace is the handoff, not the edit.",
  },
  {
    index: "07",
    title: "Review and export",
    body: "Watch the uploaded version, write notes at timecodes, and approve that version. Export the guide. Download the file they uploaded. You publish.",
  },
] as const;

export const benefits = [
  {
    title: "For the person publishing",
    body: "The sentence, the read, the shot and the note sit in one project. When the opening changes, the old note still points at the old cut.",
  },
  {
    title: "For the editor",
    body: "The approved script, the voiceover, the guide and the footage are on the project. Instructions are on a row, not in a thread that has lost its place.",
  },
] as const;

export const faqs = [
  {
    question: "Does this generate the video?",
    answer:
      "No. The picture is edited by a person in their existing editing software. The workspace keeps the script, the timings, the sources and the approvals so the edit has a record.",
  },
  {
    question: "Will it analyse my script or line up the voiceover?",
    answer:
      "No. This release does not call a model and does not transcribe audio. You paste the script, upload the recording, and write the guide rows. Word-level alignment is not available.",
  },
  {
    question: "Will the footage be cleared for me?",
    answer:
      "No. The workspace can store where a shot came from and what a person decided. Evidence recorded is not permission to use it. Unresolved rights block a release until a responsible reviewer replaces the shot or confirms the permission.",
  },
  {
    question: "What does a subscription cost, and can I pay on this site?",
    answer: `The planned prices are Starter $19 a month, Creator $49 a month, and Studio $99 a month. Annual billing is ${billingConfig.annualMonthsCharged} times the monthly price, paid once. This site does not take payment. Creating an account does not start a plan and does not charge you.`,
  },
  {
    question: "What do I get when I create an account?",
    answer:
      "A workspace you can sign in to. You can create a project, store a script and a voiceover, write a guide, keep footage notes, invite an editor, review a cut and export the guide. The account is not marked Starter, Creator or Studio.",
  },
  {
    question: "Where do review notes go?",
    answer:
      "On the cut version they were written against, at a timecode. A later cut can record how the note was resolved. It does not rewrite the earlier timestamp.",
  },
  {
    question: "Is this a production service?",
    answer: `${brand.name} is software. It does not write the script, record the narration, edit the picture, or post the video. Those stay with you and the editor you choose.`,
  },
] as const;

export const principles = [
  {
    title: "The picture answers the sentence",
    body: "A row should be able to carry the words it sits under. You choose the shot. The software does not invent one.",
  },
  {
    title: "A source note is not a licence",
    body: "Writing down where a frame came from is a record. Permission to use it is a separate decision, made by a person.",
  },
  {
    title: "The editor keeps the cut",
    body: "Suggestions, if they are added later, stay suggestions. Approval is a human decision on a named version.",
  },
  {
    title: "The project stays with the people on it",
    body: "A project’s script, narration and footage are for the people added to that project.",
  },
] as const;

export const privacySections = [
  {
    id: "scope",
    title: "What this policy describes",
    paragraphs: [
      `This policy describes the public website and the private workspace published under the name ${brand.name}, as they operate on ${brand.policyDate}. It is an account of the data the software actually handles. It is not a certification and it does not claim compliance with a named statute.`,
      "The prices on the pricing page are the planned subscription prices. This website does not take payment, does not store a card, and does not start a subscription when you create an account.",
    ],
  },
  {
    id: "account",
    title: "Accounts",
    paragraphs: [
      "Creating an account stores your name, email address, a password hash, and the workspace created with the account. Session tokens are stored as hashes. The cookie that holds the raw token is httpOnly.",
      "Signing up does not place the account on Starter, Creator or Studio. No payment provider is connected, so no card number, billing address or payment receipt is collected.",
    ],
  },
  {
    id: "public",
    title: "Contact messages",
    paragraphs: [
      "The contact form stores your name, email address, an optional channel or company, an enquiry category, a subject and a message.",
      `Those records are written to the application database so a person can read them for ${brand.email}. The site does not hand the form to an email provider, an analytics service, or a model. You are shown a reference when the record is saved. A reply is sent from ${brand.email} to the email address you entered. The page does not promise how soon.`,
      "A hash of the network address is stored with the record and used to limit repeated submissions. The address itself is not stored. The same message sent again within ten minutes returns the original reference instead of creating a second record.",
    ],
  },
  {
    id: "workspace",
    title: "Project material",
    paragraphs: [
      "A project can store a brief, script versions, claims and the sources you type, voiceover files, transcripts you paste, visual-guide rows, an asset ledger, cut files, timestamped notes, approvals and delivery files. Access is limited to people added to that project. A person who is not a member receives the same response as if the project did not exist.",
      "Files are stored on the server that hosts this deployment, under an internal id, and are served only through a short-lived link checked against the signed-in member. There is no public media bucket.",
      `Uploads through this server are limited to ${billingConfig.uploadLimitMb} MB. Duration, frame rate and codec are measured only when ffprobe is installed. If it is not, the file is still stored and hashed, and the project says that inspection did not run.`,
    ],
  },
  {
    id: "ai",
    title: "Models and training",
    paragraphs: [
      "This release does not send account details, enquiry text, scripts, narration, footage or notes to a model provider. It does not analyse a script, align a voiceover, or suggest a shot. It does not use customer material to train a model.",
      "If a transcription or language-model provider is connected later, this page will name the provider, and will say whether that provider may retain inputs, before any project material is sent.",
    ],
  },
  {
    id: "billing",
    title: "Subscriptions",
    paragraphs: [
      `Planned prices are published on the pricing page: Starter, Creator and Studio, monthly or annually at ${billingConfig.annualMonthsCharged} times the monthly price. Those figures are configuration, not a charge.`,
      "No payment provider is connected. The software does not create an active subscription, does not store payment credentials, and does not treat an account as paid.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies, local storage and analytics",
    paragraphs: [
      "Public pages do not set cookies and do not run analytics. A theme preference — light, dark, or match the system — is stored in local storage on your device. You can clear it in the browser.",
      "Signing in sets one session cookie. It is httpOnly, scoped to this site, and expires after fourteen days or when you sign out.",
    ],
  },
  {
    id: "retention",
    title: "Retention and deletion",
    paragraphs: [
      "Contact records are kept until someone with queue access deletes them, or until a deletion request that quotes the reference is completed through the contact form.",
      "Project records and files remain for as long as the project remains on this server. This policy does not state a fixed retention period, because one has not been set. An account holder can ask for deletion through the contact form.",
      "Deleting a contact message removes that row. It does not, by itself, delete an account or a project.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing and transfers",
    paragraphs: [
      "Contact form contents and project files are not passed to an email, analytics, advertising, payment, transcription or model provider by this software.",
      "Records sit on the server that hosts the deployment. This policy does not name a region. No separate international transfer is made for advertising, payment or model training, because those transfers are not performed.",
    ],
  },
  {
    id: "requests",
    title: "Access, correction and deletion requests",
    paragraphs: [
      `Write to ${brand.email}, or use the contact form. Include the message reference if you have one, and say whether you want a copy, a correction or deletion.`,
      "Workspace members can correct project text they are allowed to edit. Password resets for an invited person are issued by the workspace owner as a new temporary password.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    paragraphs: [
      `This text is dated ${brand.policyDate}. If the software starts collecting a new category of data, charging a subscription, or sending data to a provider, this page will be updated to match the software before that change is part of the public site.`,
    ],
  },
] as const;

export const termsSections = [
  {
    id: "site",
    title: "This website",
    paragraphs: [
      `${brand.name} is software for making a documentary video: a workspace for the script, voiceover, visual plan, footage, editing notes and reviews. It is not a production service, and it does not edit or publish the video for you.`,
      "The public pages explain the workspace and the planned subscription prices. The workspace, once you have an account, keeps versions of the script, voiceover, guide, sources, reviews and delivery files.",
    ],
  },
  {
    id: "account",
    title: "Accounts are not subscriptions",
    paragraphs: [
      "Creating an account opens a workspace and signs you in. It does not create a contract to pay, reserve a plan, or incur a fee.",
      "The planned prices are Starter at $19 a month, Creator at $49 a month, and Studio at $99 a month. Annual billing is planned at ten times the monthly price, paid once. This website does not collect that money. No account is placed on those plans.",
      "When a payment provider is connected, a subscription will be active only after that provider confirms it. Until then, the workspace you can use is the one described on the features page, and the planned project, people and storage allowances are not applied as a paid plan.",
    ],
  },
  {
    id: "messages",
    title: "Messages are not orders",
    paragraphs: [
      `Sending the contact form records a message. It does not create a contract or a subscription. A person replies from ${brand.email} to the email address you entered. The site does not promise how soon.`,
    ],
  },
  {
    id: "media",
    title: "Your material",
    paragraphs: [
      "You keep the rights in the scripts, narration, footage and other material you supply. You grant a limited permission to store that material so the people on the project can do the work.",
      "You are responsible for having the rights you say you have. The workspace does not grant those rights, and it does not promise that a clip is cleared because a source was written down.",
      `Each upload through this server is limited to ${billingConfig.uploadLimitMb} MB.`,
    ],
  },
  {
    id: "approvals",
    title: "Approvals and versions",
    paragraphs: [
      "A person with permission approves an exact cut. Notes stay on the version they were written on. A later version can record a resolution. It does not move the original timecode.",
      "Locked scripts, voiceovers, guides and cuts are kept. A replacement script creates a new version. Approvals that depended on the previous version remain on that version and are marked so the new version can be approved again.",
    ],
  },
  {
    id: "ai",
    title: "What the software does not decide",
    paragraphs: [
      ...notInThisRelease.slice(0, 3),
      "The workspace listed here is the one that runs: you enter the script, the guide and the source notes. A person approves a cut.",
    ],
  },
  {
    id: "delivery",
    title: "Editing and publication",
    paragraphs: [
      "The edit is made in existing editing software. This website is not a nonlinear editor and it does not render a finished documentary.",
      "You can export the guide and download files that were uploaded to the project. You publish. Nothing here posts to YouTube or any other platform.",
      "A file’s name, size and hash can be recorded without a guarantee of its codec or duration, unless the server has actually inspected it. The project states when inspection did not run.",
    ],
  },
  {
    id: "confidential",
    title: "Confidentiality",
    paragraphs: [
      "Project material is visible to the people added to that project and to the operators of the server. It is not published on the public site. You should not send material you cannot share with those people.",
    ],
  },
  {
    id: "included",
    title: "The workspace the plans describe",
    paragraphs: [
      `Every planned plan describes the same workspace: ${sharedWorkspace.join("; ")}.`,
      "The plans differ in the number of projects, people and storage they are intended to include. Those limits are not enforced while billing is disconnected, and an account is not described as being on a plan.",
    ],
  },
  {
    id: "liability",
    title: "Availability and liability",
    paragraphs: [
      "The public site and the workspace are offered so you can read about the product, send a message, create an account, and keep a production record. Availability is not warranted. These terms do not set a damages figure.",
    ],
  },
  {
    id: "disputes",
    title: "Disputes",
    paragraphs: [
      "These website terms do not choose a court or a governing law. A later written agreement, if you make one, would name those.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    paragraphs: [
      `These terms are dated ${brand.policyDate}. If payment starts, or a model is connected, the terms will change to match before that is part of the public site.`,
    ],
  },
] as const;
