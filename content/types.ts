export type Box = "ai" | "both" | "person";
export type Style = "N" | "P" | "W" | "M" | "O";
export type TrackId = "accounting" | "mass-communication" | "microbiology";

export type Career = { name: string; does: string; style: Style; tuesday?: string };
export type SortTask = { task: string; box: Box; why: string };
export type SkillIdea = { name: string; how: string };

export type DayTask =
  | {
      kind: "match";
      title: string;
      intro: string;
      tables: { caption: string; head: string[]; rows: string[][] }[];
      choices: string[];
      items: { label: string; answer: string; why: string }[];
      messagePrompt: string;
      example: string;
      note?: string;
    }
  | {
      kind: "write";
      title: string;
      intro: string;
      maxWords: number;
      avoid: { words: string[]; say: string }[];
      messagePrompt: string;
      example: string;
      good: string[];
    };

/** Everything that changes from one department to another. */
export type Track = {
  id: TrackId;
  department: string;
  careers: (Career & { tuesday: string })[];
  licence: string;
  job: string;
  /** Twelve tasks. The last three involve people. */
  tasks: string[];
  aiList: string[];
  /** Positions in aiList that are wrong, with the reason. */
  aiWrong: { index: number; why: string }[];
  aiMissing: string;
  inField: string;
  sort: SortTask[];
  quick: { question: string; best: string };
  day: DayTask;
  skills: Record<Box, SkillIdea[]>;
  studyExample: { first: string; second: string; choice: string };
};
