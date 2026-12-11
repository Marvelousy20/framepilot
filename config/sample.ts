export type SampleFrame = "aerial" | "river" | "coast";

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
  proposalNote?: string;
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

const aerialEvidence = {
  provider: "scenefloww illustration",
  reference: "Original still, river of finished glass",
  terms: "Made for this sample. No third-party file.",
  state: "evidence-recorded" as const,
  detail: "The source is recorded. That record is not a broadcast clearance.",
};

const coastEvidence = {
  provider: "None",
  reference: "Fictional night coast",
  terms: "No archive was consulted.",
  state: "unknown" as const,
  detail: "There is no source to review. Unknown is not a clearance.",
};

const sharedFirst: SampleRow = {
  id: "R01",
  inMs: 0,
  outMs: 6000,
  narration: "Before dawn, the river held a city of finished glass.",
  instruction: "Elevated view down the river. Finished towers only. No cranes in frame.",
  frame: "aerial",
  shotType: "Aerial",
  decision: "Selected",
  evidence: aerialEvidence,
};

const sharedLast: SampleRow = {
  id: "R03",
  inMs: 12000,
  outMs: 18000,
  narration: "The route that night was a chain of cities along one dark sea.",
  instruction: "Night coast. City lights and open water. No labels, no map credit.",
  frame: "coast",
  shotType: "Aerial",
  decision: "Selected",
  evidence: coastEvidence,
};

const craneLine = "Across the water, the new tower was still a cage of cranes.";
const craneNote =
  "At 00:07 the narration is on the cranes. The finished river does not show them. Replace it with the quay before this beat stays.";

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
        narration: craneLine,
        instruction: "Hold the finished river. Proposed replacement: the quay, the unfinished tower, and the cranes.",
        frame: "aerial",
        proposal: "river",
        proposalNote: "Proposed replacement: the quay and the cranes. The selected frame on Cut v1 is the finished river.",
        shotType: "Aerial",
        decision: "Proposed",
        evidence: {
          provider: "scenefloww illustration",
          reference: "Finished river held over a line about cranes",
          terms: "Original still. Editorial match is still open.",
          state: "review-needed",
          detail:
            "The line names a cage of cranes. The finished river does not show them. Evidence of a better frame is not permission, and the picture has not been accepted.",
        },
      },
      sharedLast,
    ],
    note: {
      atMs: 7000,
      body: craneNote,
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
        narration: craneLine,
        instruction: "From the quay: the unfinished glass tower and the cranes over the same water.",
        frame: "river",
        shotType: "Street",
        decision: "Selected",
        evidence: {
          provider: "scenefloww illustration",
          reference: "Original quay still",
          terms: "Made for this sample. No external rights holder.",
          state: "evidence-recorded",
          detail: "The quay was accepted for this illustration. The record still says evidence recorded, not permission confirmed.",
        },
      },
      sharedLast,
    ],
    note: {
      atMs: 7000,
      body: craneNote,
      state: "resolved",
      assignee: "Editor (illustrative)",
      resolution: "Resolved on cut v2 by the illustrative approver. The note stays attached to v1 at 00:07.",
    },
    approval: "Cut v2 approved for this illustration. Cut v1 was not overwritten.",
  },
];

export const sampleEpisode = {
  title: "Inside the World's Most Extraordinary Cities",
  label: "Illustrative project",
  summary:
    "A fictional opening, made for this site. It is not a customer film, not a case study, and not archive footage.",
};
