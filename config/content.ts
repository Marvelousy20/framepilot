import { brand } from "./brand";
import { narration } from "./production";
import { billingConfig, notInThisRelease, plannedProduction } from "./plans";

export const audiences = [
  ["Documentary YouTubers", "A topic becomes a film without a separate editor, a shot spreadsheet, or a folder of notes."],
  ["Faceless channels", "The narration, the pictures and the cut are produced from the idea, then you redirect them."],
  ["Educational creators", "The script stays tied to sources. A claim without a source is not treated as checked."],
  ["Digital storytellers", "You keep the creative decisions. The production work is the engine’s."],
  ["Production teams", "Several videos can move through the same path, from topic to a file you can download."],
] as const;

export const capabilities = [
  {
    index: "01",
    title: "Research and the script",
    body: "From the topic, the engine is meant to gather sources, separate checked facts from open questions, and write a narration near the word count you asked for. You can edit it and approve it.",
  },
  {
    index: "02",
    title: "Narration",
    body: "A chosen voice reads the approved script, or you supply the read. The audio, not a guess, sets the timeline.",
  },
  {
    index: "03",
    title: "Footage that matches the line",
    body: "Each beat should show the person, place or thing the line names. A source and its terms stay with the shot. A public file is not treated as cleared.",
  },
  {
    index: "04",
    title: "A first cut",
    body: "Shots are timed to the narration, with chapter cards and transitions, so you are watching a video rather than filling a spreadsheet.",
  },
  {
    index: "05",
    title: "Changes in ordinary language",
    body: "Pause on a moment and say what should change. That part of the cut is revised. Earlier approvals stay put.",
  },
  {
    index: "06",
    title: "A file you can download",
    body: "After you approve the cut, the render is an MP4. The video is complete only when that file exists. The script, captions and attribution come with it.",
  },
] as const;

export const howItWorks = [
  {
    index: "01",
    title: "Start with a topic",
    body: `You enter the subject and how many words the script should be. At ${narration.wordsPerMinute} words a minute, that length is an estimate of the narration. You do not upload a script, a voiceover, or footage to begin.`,
  },
  {
    index: "02",
    title: "Research and script",
    body: "The engine researches the topic, keeps the sources, and writes the narration, including the opening and the chapters. You edit it, ask for a change, or approve it. A citation is never invented.",
  },
  {
    index: "03",
    title: "Narration",
    body: "You pick a documentary voice and hear it, or you upload your own read. The spoken audio is the clock for the pictures.",
  },
  {
    index: "04",
    title: "Pictures and the first cut",
    body: "The line is matched to a clip, a photograph, a map or a graphic that belongs to it. The first cut is assembled for you, with the source of each shot recorded.",
  },
  {
    index: "05",
    title: "Direct the cut",
    body: "You watch the preview and say what to change at that moment: a different shot, a longer hold, a quieter music bed. The revision is another version, not a silent overwrite.",
  },
  {
    index: "06",
    title: "Render and download",
    body: "When you approve it, the finished MP4 is rendered. You download the video, the script, the captions and the attribution. Nothing is marked complete before that file is actually there.",
  },
] as const;

export const faqs = [
  {
    question: "Do I need a script, a voiceover, or footage to start?",
    answer:
      "No. The start is a topic and a target word count. The narration length is estimated from that count. You are not asked to upload a script, a recording, or clips.",
  },
  {
    question: "Will I get a video file from this server today?",
    answer:
      "No. Saving a video stores the topic and the word count. Research, narration, footage search, assembly and rendering are not connected, so no script and no media file are produced.",
  },
  {
    question: "How long will the video be?",
    answer: `The estimate uses ${narration.wordsPerMinute} words a minute of narration. It is a guide to the spoken length, not the duration of a rendered file. A script can be between ${narration.minWords} and ${narration.maxWords} words.`,
  },
  {
    question: "Are the facts checked?",
    answer:
      "When research runs, sources stay with the claims, and an unsupported line is not presented as verified. This server does not research, so it does not write citations.",
  },
  {
    question: "Is the footage cleared?",
    answer:
      "No. A source record is not a licence, and a public clip is not assumed to be cleared for the video. This server does not fetch footage.",
  },
  {
    question: "What does a subscription include, and can I pay here?",
    answer: `The planned prices are Starter $19 a month, Creator $49 a month, and Studio $99 a month. Annual billing is ${billingConfig.annualMonthsCharged} times the monthly price, paid once. Allowances are a number of videos, a word cap, a render size and revision passes. This site does not take payment, and starting a video does not spend a credit.`,
  },
  {
    question: "Do I bring an editor?",
    answer: `${brand.name} is the production. You direct it. You do not assemble the timeline or hand the cut to someone else.`,
  },
] as const;

export const principles = [
  {
    title: "You bring the idea",
    body: "The start is a topic and a length. The production work belongs to the engine.",
  },
  {
    title: "A source is not invented",
    body: "A claim is only as strong as the source beside it. Nothing here writes a citation that was not retrieved.",
  },
  {
    title: "A picture is not a licence",
    body: "The shot should be the thing the line names. Recording where it came from does not clear it for use.",
  },
  {
    title: "Complete means a file",
    body: "A script, a plan, or a storyboard is not the delivery. The video is complete when the media file has been rendered.",
  },
] as const;

export const privacySections = [
  {
    id: "scope",
    title: "What this policy describes",
    paragraphs: [
      `This policy describes the public website and the production account published under the name ${brand.name}, as they operate on ${brand.policyDate}. It is an account of the data the software actually handles. It is not a certification and it does not claim compliance with a named statute.`,
      "The prices on the pricing page are the planned subscription prices. This website does not take payment, does not store a card, and does not start a subscription when you create an account.",
    ],
  },
  {
    id: "account",
    title: "Accounts",
    paragraphs: [
      "Creating an account stores your name, email address, a password hash, and the account that holds your videos. Session tokens are stored as hashes. The cookie that holds the raw token is httpOnly.",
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
    title: "Videos",
    paragraphs: [
      "Starting a video stores the topic, the target word count, the narration speed used for the estimate, the estimated length, and the status. The status saved today is that the idea was recorded. No script, narration, footage or video file is generated from it. Older records on this server may still hold scripts, voice files and cuts from the previous production record. Those files stay limited to the people on that record.",
      "Files are stored on the server that hosts this deployment, under an internal id, and are served only through a short-lived link checked against the signed-in member. There is no public media bucket.",
      `Uploads through this server are limited to ${billingConfig.uploadLimitMb} MB. Duration, frame rate and codec are measured only when ffprobe is installed. If it is not, the file is still stored and hashed, and the project says that inspection did not run.`,
    ],
  },
  {
    id: "ai",
    title: "Models and training",
    paragraphs: [
      "This release does not send the topic, account details, or contact messages to a model, a voice provider, a footage provider, or a renderer. It does not research the topic. It does not use customer material to train a model.",
      "If a research, voice, footage or render provider is connected later, this page will name it, and will say whether it may retain inputs, before a topic is sent.",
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
      "People on an older production record can correct text they are allowed to edit. Password resets for an invited person are issued by the account owner as a new temporary password.",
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
      `${brand.name} is an AI production engine for documentary videos. You start with a topic and a word count. The intended result is a rendered video you direct, not a shot list for an editor you hire.`,
      "On this server, starting a video stores that idea and an estimated narration length. It does not research, narrate, fetch footage, assemble a timeline, or render a file.",
    ],
  },
  {
    id: "account",
    title: "Accounts are not subscriptions",
    paragraphs: [
      "Creating an account signs you in and gives you a place to start videos. It does not create a contract to pay, reserve a plan, or incur a fee.",
      "The planned prices are Starter at $19 a month, Creator at $49 a month, and Studio at $99 a month. Annual billing is planned at ten times the monthly price, paid once. This website does not collect that money. No account is placed on those plans.",
      "When a payment provider is connected, a subscription will be active only after that provider confirms it. Until then, planned video, word-count, render and revision allowances are not applied, and starting a video does not spend a credit.",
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
      "You keep the rights in scripts, narration, footage and other material you supply. You grant a limited permission to store that material so a production on your account can use it. This server does not fetch footage.",
      "You are responsible for the rights in material you supply. Recording a source does not clear a clip for use.",
      `Each upload through this server is limited to ${billingConfig.uploadLimitMb} MB.`,
    ],
  },
  {
    id: "approvals",
    title: "Approvals and versions",
    paragraphs: [
      "When a cut exists, an approval applies to that version. A later revision keeps the earlier version so it can be compared and restored.",
      "On this server, a new video has no script, narration, footage or cut to approve. Older records may still hold locked scripts, voiceovers, guides and cuts. A replacement on those records creates a new version, and approvals stay on the version they were given.",
    ],
  },
  {
    id: "ai",
    title: "What the software does not decide",
    paragraphs: [
      ...notInThisRelease.slice(0, 3),
      "The production path on this server ends when the topic and the estimated narration length are saved.",
    ],
  },
  {
    id: "delivery",
    title: "Editing and publication",
    paragraphs: [
      "The intended delivery is a rendered MP4, the script, captions and an attribution record. On this server that file is not produced. A video is not marked complete until a media file has been generated and checked.",
      "Nothing here posts to YouTube or any other platform. Older records can still export a guide and download files that were uploaded to them.",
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
    title: "What the plans describe",
    paragraphs: [
      `Every planned plan describes the same production: ${plannedProduction.join("; ")}.`,
      "The plans differ in videos per month, the word cap, the render size and the revision passes. Those allowances are not enforced while billing and rendering are disconnected, and an account is not described as being on a plan.",
    ],
  },
  {
    id: "liability",
    title: "Availability and liability",
    paragraphs: [
      "The public site and the account are offered so you can read about the product, send a message, create an account, and save a video topic. Availability is not warranted. These terms do not set a damages figure.",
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
