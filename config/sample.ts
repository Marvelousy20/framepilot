export type SampleFrame = "wide" | "entrance" | "board";

export type SampleEvidenceState =
  | "unknown"
  | "evidence-recorded"
  | "review-needed"
  | "permission-confirmed"
  | "hold-replace";

export type SampleRow = {
  id: string;
  inMs: number;
  outMs: number;
  narration: string;
  instruction: string;
  frame: SampleFrame;
  proposal?: SampleFrame;
  shotType: string;
  decision: string;
  evidence: {
    provider: string;
    reference: string;
    terms: string;
    state: SampleEvidenceState;
    detail: string;
  };
};

export type SampleCut = {
  id: "v1" | "v2";
  label: string;
  rows: SampleRow[];
  note: {
    atMs: number;
    body: string;
    state: "open" | "resolved";
    assignee: string;
    resolution?: string;
  };
  approval?: string;
};

const wideEvidence = {
  provider: "Cut Ledger illustration",
  reference: "Original storyboard, wide night exterior",
  terms: "Drawn for this sample. No third-party file.",
  state: "evidence-recorded" as const,
  detail: "The source is recorded. That record is not a broadcast clearance.",
};

const boardEvidence = {
  provider: "None",
  reference: "Fictional departure board",
  terms: "No archive was consulted.",
  state: "unknown" as const,
  detail: "There is no source to review. Unknown is not a clearance.",
};

const sharedFirst: SampleRow = {
  id: "R01",
  inMs: 0,
  outMs: 6000,
  narration: "By the last winter timetable, the last train had already gone.",
  instruction: "Wide night exterior. Brick station, round clock at midnight, one platform lamp.",
  frame: "wide",
  shotType: "Still",
  decision: "Selected",
  evidence: wideEvidence,
};

const sharedLast: SampleRow = {
  id: "R03",
  inMs: 12000,
  outMs: 18000,
  narration: "Inside, the departure board still listed towns nobody was travelling to.",
  instruction: "Departure board in the dark concourse. Town names are fictional.",
  frame: "board",
  shotType: "Still",
  decision: "Selected",
  evidence: boardEvidence,
};

export const sampleCuts: SampleCut[] = [
  {
    id: "v1",
    label: "Cut v1",
    rows: [
      sharedFirst,
      {
        id: "R02",
        inMs: 6000,
        outMs: 12000,
        narration: "The doors were locked. A paper notice curled against the glass.",
        instruction: "Hold the wide. Proposed replacement: the locked entrance and the notice.",
        frame: "wide",
        proposal: "entrance",
        shotType: "Still",
        decision: "Proposed",
        evidence: {
          provider: "Cut Ledger illustration",
          reference: "Wide held over a line about the doors",
          terms: "Original storyboard. Editorial match is still open.",
          state: "review-needed",
          detail: "The line names locked doors. The wide does not show them. Evidence of a better frame is not permission, and the picture has not been accepted.",
        },
      },
      sharedLast,
    ],
    note: {
      atMs: 7000,
      body: "At 00:07 the narration is on the locked doors. The wide does not show them. Replace it with the entrance before this beat stays.",
      state: "open",
      assignee: "Editor (illustrative)",
    },
  },
  {
    id: "v2",
    label: "Cut v2",
    rows: [
      sharedFirst,
      {
        id: "R02",
        inMs: 6000,
        outMs: 12000,
        narration: "The doors were locked. A paper notice curled against the glass.",
        instruction: "Entrance storyboard: locked double doors, paper notice, the same clock and lamp.",
        frame: "entrance",
        shotType: "Still",
        decision: "Selected",
        evidence: {
          provider: "Cut Ledger illustration",
          reference: "Original entrance storyboard",
          terms: "Drawn for this sample. No external rights holder.",
          state: "evidence-recorded",
          detail: "The entrance was accepted for this illustration. The ledger still says evidence recorded, not permission confirmed.",
        },
      },
      sharedLast,
    ],
    note: {
      atMs: 7000,
      body: "At 00:07 the narration is on the locked doors. The wide does not show them. Replace it with the entrance before this beat stays.",
      state: "resolved",
      assignee: "Editor (illustrative)",
      resolution: "Resolved on cut v2 by the illustrative approver. The note stays attached to v1 at 00:07.",
    },
    approval: "Cut v2 approved for this illustration. Cut v1 was not overwritten.",
  },
];

export const sampleEpisode = {
  title: "The Station That Closed at Midnight",
  label: "Illustrative project",
  summary:
    "A fictional opening, drawn for this site. It is not a customer film, not a case study, and not archive footage.",
};
