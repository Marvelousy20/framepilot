import { brand } from "./brand";

export const workflowSteps = [
  {
    index: "01",
    title: "Intake",
    body: "You send the channel, the runtime you have in mind, a desired date, and whether the script and voiceover already exist. The reply is a scope: what is included, what is not, and a fee. Nothing on this site takes payment.",
  },
  {
    index: "02",
    title: "Script lock",
    body: "The approved script is stored as a version. Locking it records who locked it and when. A quoted claim can sit beside its source, or be held back until a person has read the competing account. A model is not asked to invent a citation.",
  },
  {
    index: "03",
    title: "Voiceover lock",
    body: "The recorded read is the clock. When a file is attached, the guide can be confirmed against that file and that script version. Without the recording, every timing stays provisional. Word-level alignment is a separate step, and it is only as good as the tool connected to the project.",
  },
  {
    index: "04",
    title: "Visual guide",
    body: "Each beat has a stable row: in and out, the words it covers, the picture, the source, a fallback, and a decision. Rows can be exported with those ids so a later version can be compared without losing the earlier one.",
  },
  {
    index: "05",
    title: "Opening review",
    body: "The first five minutes are a checkpoint for pace, picture, music level and graphics, before the rest of the edit is built. Notes land on that cut, at a timecode.",
  },
  {
    index: "06",
    title: "Full cut",
    body: "The editor works in the software they already use. The workspace keeps the proxy, the notes, and the approval against that exact version. A new cut does not move an old note.",
  },
  {
    index: "07",
    title: "Delivery",
    body: "The bundle is the approved master, captions if they were scoped, chapter times, and the source record. You publish. The workspace does not post to YouTube.",
  },
] as const;

export const pilotSend = [
  "An approved script.",
  "A recorded voiceover you have the right to use.",
  "The runtime band and the delivery format you want.",
  "References for the channel’s existing style, if you have them.",
];

export const pilotReceive = [
  "A timed visual guide.",
  "A source record for the footage and stills in that guide.",
  "A review of the first five minutes.",
  "One consolidated revision round.",
  "A final delivery inside the runtime you agreed.",
];

export const pilotSeparate = [
  "Rush delivery.",
  "Specialist archive purchases.",
  "Thumbnails.",
  "A change to a hook that was already approved.",
  "Research and script development.",
];

export const faqs = [
  {
    question: "Does this generate the video?",
    answer:
      "No. The picture is edited by a person in their existing editing software. The workspace keeps the script, the timings, the sources and the approvals so the edit has a record.",
  },
  {
    question: "Will you clear the footage?",
    answer:
      "No. The workspace can store where a shot came from and what a person decided. Evidence recorded is not permission to use it. Unresolved rights block a release until a responsible reviewer replaces the shot or confirms the permission.",
  },
  {
    question: "What does a pilot cost?",
    answer:
      "The fee is fixed after a scope review. It depends on runtime, footage difficulty, graphics, and the revision terms you agree. This site does not list a price and does not take payment.",
  },
  {
    question: "Can you write the script?",
    answer:
      "Research and script development can be scoped separately. The production pilot starts from an approved script and a recorded voiceover.",
  },
  {
    question: "Where do review notes go?",
    answer:
      "On the cut version they were written against, at a timecode. A later cut can record how the note was resolved. It does not rewrite the earlier timestamp.",
  },
  {
    question: "Who approves the cut?",
    answer:
      "A named approver approves an exact version. If the locked script, voiceover or guide changes afterwards, that approval stays on the old version and the new one needs its own.",
  },
] as const;

export const principles = [
  {
    title: "Accuracy",
    body: "The picture should be able to answer the sentence it sits under. A finished skyline is not a picture of a tower still under cranes.",
  },
  {
    title: "Source accountability",
    body: "Writing down where a frame came from is a record. It is not a licence. The two states stay separate.",
  },
  {
    title: "Creative control",
    body: "An editor can reject a suggestion. Approval is a human decision on a named version, with a name and a time attached.",
  },
  {
    title: "Privacy",
    body: "A project’s script, narration and footage are for the people on that project. Public forms do not ask you to upload them.",
  },
] as const;

export const privacySections = [
  {
    id: "scope",
    title: "What this policy describes",
    paragraphs: [
      `This policy describes the public website and the private production workspace published under the name ${brand.name}, as they operate on ${brand.policyDate}. It is an account of the data the software actually handles. It is not a certification and it does not claim compliance with a named statute.`,
      "Paid production, if you later commission it, is governed by a written agreement. That agreement names the parties, the fee and the governing law. This website does not take payment.",
    ],
  },
  {
    id: "public",
    title: "Project enquiries and contact messages",
    paragraphs: [
      "The Start a project form stores your name, email address, channel URL, runtime band, desired date, script readiness, voiceover readiness, project goal, delivery format, and any optional context you type. It can also store a request for separately scoped script support.",
      "The contact form stores your name, email address, an optional channel or company, an enquiry category, a subject and a message.",
      `Those records are written to the application database so a producer can read them for ${brand.email}. The site does not hand the form to an email provider, an analytics service, or a model. You are shown a reference when the record is saved. A producer replies from ${brand.email} to the email address you entered. The page does not promise how soon.`,
      "A hash of the network address is stored with the record and used to limit repeated submissions. The address itself is not stored. The same enquiry sent again within ten minutes returns the original reference instead of creating a second record.",
      "Do not put a full script, a voiceover, or footage in these forms. Those files are exchanged only after scope is agreed.",
    ],
  },
  {
    id: "workspace",
    title: "Accounts and project material",
    paragraphs: [
      "The workspace is private. An account stores a name, an email address, a role, and a password hash. Session tokens are stored as hashes. The cookie that holds the raw token is httpOnly.",
      "A project can store a brief, script versions, claims and the sources you type, voiceover files, transcripts, visual-guide rows, an asset ledger, cut files, timestamped notes, approvals and delivery files. Access is limited to people added to that project. A person who is not a member receives the same response as if the project did not exist.",
      "Files are stored on the server that hosts this deployment, under an internal id, and are served only through a short-lived link checked against the signed-in member. There is no public media bucket.",
      "Uploads through this server are limited to 32 MB. Duration, frame rate and codec are measured only when ffprobe is installed. If it is not, the file is still stored and hashed, and the project says that inspection did not run.",
    ],
  },
  {
    id: "ai",
    title: "Models and training",
    paragraphs: [
      "This release does not send enquiry text, scripts, narration, footage or notes to a model provider. It does not use customer material to train a model.",
      "If a transcription or language-model provider is connected later, the production agreement will name the provider, and will say whether that provider may retain inputs, before any project material is sent. Nothing in this software approves a cut, invents a citation, or treats a source note as permission.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies, local storage and analytics",
    paragraphs: [
      "Public pages do not set cookies and do not run analytics. A theme preference — light, dark, or match the system — is stored in local storage on your device. You can clear it in the browser.",
      "Signing in to the workspace sets one session cookie. It is httpOnly, scoped to this site, and expires after fourteen days or when you sign out.",
    ],
  },
  {
    id: "retention",
    title: "Retention and deletion",
    paragraphs: [
      "Enquiry records are kept until someone with queue access deletes them, or until a deletion request that quotes the reference is completed through the contact form.",
      "Project records and files remain for as long as the project remains on this server. This policy does not state a fixed retention period, because one has not been set. A project member can ask for deletion through the contact form.",
      "Deleting an enquiry removes that row. It does not, by itself, delete a later project created from the conversation.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing and transfers",
    paragraphs: [
      "Public form contents and project files are not passed to an email, analytics, advertising, transcription or model provider by this software.",
      "Records sit on the server that hosts the deployment. This policy does not name a region. No separate international transfer is made for advertising or model training, because those transfers are not performed.",
    ],
  },
  {
    id: "requests",
    title: "Access, correction and deletion requests",
    paragraphs: [
      `Write to ${brand.email}, or use the contact form. Include the enquiry reference if you have one, and say whether you want a copy, a correction or deletion.`,
      "Workspace members can correct project text they are allowed to edit. Password resets are issued by an owner as a new temporary password.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    paragraphs: [
      `This text is dated ${brand.policyDate}. If the software starts collecting a new category of data, or sending data to a provider, this page will be updated to match the software before that collection is part of the public site.`,
    ],
  },
] as const;

export const termsSections = [
  {
    id: "site",
    title: "This website",
    paragraphs: [
      `${brand.name} is a production workspace and a way to ask for a scoped documentary edit. The public pages explain the work. The workspace, when you are given access, keeps versions of the script, voiceover, guide, sources, reviews and delivery.`,
      "The sample episode, Inside the World's Most Extraordinary Cities, is fiction made for this site. It is not a customer, and the frames are original illustrations, not archive footage.",
    ],
  },
  {
    id: "enquiries",
    title: "Enquiries are not orders",
    paragraphs: [
      `Sending the start form or the contact form records a request. It does not create a contract, reserve a date, or incur a fee. A producer replies from ${brand.email} to the email address you entered with a scope. Work starts when that scope is agreed in writing.`,
      "The desired date you enter is a target. It is not a confirmed delivery date.",
    ],
  },
  {
    id: "pilot",
    title: "The managed pilot",
    paragraphs: [
      "The pilot described on the site is the usual shape of the work: one approved script and voiceover, a visual guide, a source record, a review of the first five minutes, one consolidated revision round, and a final delivery inside an agreed runtime.",
      "The written scope controls. It sets the runtime, footage difficulty, graphics, who owns the voiceover, the review checkpoints, the revision limit, the delivery format, the currency and the payment milestones. Rush work, specialist archive purchases, thumbnails, research, script development, and a change to an approved hook are scoped separately unless the agreement includes them.",
      "This website does not display a price, does not offer a subscription, and does not take payment.",
    ],
  },
  {
    id: "media",
    title: "Your material",
    paragraphs: [
      "You keep the rights in the scripts, narration, footage and other material you supply. You grant a limited permission to use that material to do the agreed work and to keep the project record.",
      "You are responsible for having the rights you say you have. The workspace does not grant those rights, and it does not promise that a clip is cleared because a source was written down.",
    ],
  },
  {
    id: "approvals",
    title: "Approvals, versions and revisions",
    paragraphs: [
      "A named approver approves an exact cut. Notes stay on the version they were written on. A later version can record a resolution. It does not move the original timecode.",
      "Locked scripts, voiceovers, guides and cuts are kept. A replacement opening creates a new version. Approvals that depended on the previous version remain on that version and are marked so the new version can be approved again.",
      "The one consolidated revision round is part of the pilot only when the agreement says so. Further rounds are additional scope.",
    ],
  },
  {
    id: "ai",
    title: "Assistance and its limits",
    paragraphs: [
      "Tools may later help align a transcript or suggest a shot from material you supplied. They do not approve an edit, invent a source, or decide that a use is permitted. A person makes those decisions.",
      "This release does not call a model. The absence of a suggestion is not a judgement on the cut.",
    ],
  },
  {
    id: "delivery",
    title: "Editing, delivery and publication",
    paragraphs: [
      "The edit is made in existing editing software. This website is not a nonlinear editor.",
      "Delivery is the agreed master and the records that were scoped, which can include captions, chapter times and the source ledger. You publish. Nothing here posts to YouTube or any other platform.",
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
    id: "liability",
    title: "Availability and liability",
    paragraphs: [
      "The public site and the workspace are offered so you can read about the work, send an enquiry, and, when invited, keep a production record. Availability is not warranted.",
      "Liability for paid work, including any cap and any exclusions, is set in the production agreement. These website terms do not invent a damages figure.",
    ],
  },
  {
    id: "disputes",
    title: "Disputes",
    paragraphs: [
      "A production agreement names the governing law and the venue before work starts. These website terms do not choose a court.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    paragraphs: [
      `These terms are dated ${brand.policyDate}. A later agreement for a specific episode controls over this page where they differ.`,
    ],
  },
] as const;
