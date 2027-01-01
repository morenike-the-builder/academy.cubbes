import type { Career, Style } from "./types";

export const STYLE: Record<Style, string> = {
  N: "working with figures",
  P: "working with people",
  W: "working with words",
  M: "making and fixing things",
  O: "planning and organising",
};

/** Five careers for each department in the Career Check. */
export const CAREERS: Record<string, Career[]> = {
  Accounting: [
    { style: "N", name: "Financial analyst", does: "Studies a company’s money and advises what to do next." },
    { style: "O", name: "Internal auditor", does: "Checks that money and rules are handled properly." },
    { style: "P", name: "Tax adviser", does: "Helps people and businesses pay the right tax." },
    { style: "M", name: "Fintech product associate", does: "Helps build money apps people can use." },
    { style: "W", name: "Business journalist", does: "Explains money news in plain words." },
  ],
  Law: [
    { style: "P", name: "Lawyer in practice", does: "Advises clients and speaks for them." },
    { style: "W", name: "Legal researcher", does: "Finds the law on a question and explains it." },
    { style: "O", name: "Compliance officer", does: "Makes sure a company follows the rules." },
    { style: "M", name: "Legal technology associate", does: "Helps build tools that lawyers use." },
    { style: "N", name: "Fraud and risk analyst", does: "Studies records to find what doesn’t add up." },
  ],
  Nursing: [
    { style: "P", name: "Community health nurse", does: "Cares for people where they live." },
    { style: "O", name: "Clinic manager", does: "Keeps staff, supplies and patients moving." },
    { style: "M", name: "Theatre nurse", does: "Prepares equipment and assists in surgery." },
    { style: "W", name: "Health educator", does: "Teaches people how to stay well." },
    { style: "N", name: "Health data analyst", does: "Uses patient figures to improve care." },
  ],
  Microbiology: [
    { style: "M", name: "Quality control analyst", does: "Tests food, drinks or medicine before people use them." },
    { style: "P", name: "Public health officer", does: "Works with communities to stop disease spreading." },
    { style: "O", name: "Food safety officer", does: "Checks that kitchens and factories are safe." },
    { style: "N", name: "Health data analyst", does: "Uses figures to see where disease is rising." },
    { style: "W", name: "Science writer", does: "Explains research so anyone can follow it." },
  ],
  "Mass Communication": [
    { style: "W", name: "Copywriter", does: "Writes words that help people decide." },
    { style: "M", name: "Video producer", does: "Plans, films and edits video." },
    { style: "P", name: "Public relations officer", does: "Looks after how people see an organisation." },
    { style: "O", name: "Campaign manager", does: "Runs adverts and events from start to finish." },
    { style: "N", name: "Audience analyst", does: "Studies what people watch, read and share." },
  ],
  "Computer Science": [
    { style: "M", name: "Software developer", does: "Builds apps and websites." },
    { style: "N", name: "Data analyst", does: "Finds answers in a company’s data." },
    { style: "P", name: "IT support specialist", does: "Helps people when technology fails." },
    { style: "O", name: "IT project coordinator", does: "Keeps a technology team on schedule." },
    { style: "W", name: "Technical writer", does: "Writes guides people can follow." },
  ],
  Engineering: [
    { style: "M", name: "Design engineer", does: "Turns an idea into drawings that can be built." },
    { style: "O", name: "Project engineer", does: "Keeps a site on time and on budget." },
    { style: "N", name: "Cost estimator", does: "Works out what a project will cost." },
    { style: "P", name: "Technical sales engineer", does: "Helps customers choose the right equipment." },
    { style: "W", name: "Technical writer", does: "Writes guides and safety instructions." },
  ],
  "Another course": [
    { style: "P", name: "Customer success officer", does: "Helps customers get what they paid for." },
    { style: "O", name: "Operations officer", does: "Keeps the daily work of a company running." },
    { style: "N", name: "Data analyst", does: "Finds answers in a company’s data." },
    { style: "W", name: "Content writer", does: "Writes for websites, brands and newsletters." },
    { style: "M", name: "Product designer", does: "Designs apps that are easy to use." },
  ],
};

export const LEVELS = ["100 level", "200 level", "300 level", "400 level", "500 level", "Graduate or NYSC"];

export const QUESTIONS: { q: string; options: [Style, string][] }[] = [
  { q: "What would be a good day at work?", options: [["P", "Helping someone solve a problem"], ["N", "Finding the answer in a set of figures"], ["M", "Making something that works"], ["W", "Writing something people enjoy"]] },
  { q: "What do you usually do in a group project?", options: [["O", "Plan who does what"], ["P", "Talk to the lecturer and other groups"], ["N", "Handle the calculations"], ["M", "Build the slides or the model"]] },
  { q: "What do friends ask you for?", options: [["P", "Advice"], ["W", "Help with their writing"], ["M", "Help fixing something"], ["O", "Help getting organised"]] },
  { q: "Which task would you choose?", options: [["N", "Work out why a shop’s sales dropped"], ["W", "Write a message to 500 people"], ["O", "Plan an event for 200 people"], ["M", "Fix an app that isn’t working"]] },
  { q: "What would make you proud?", options: [["P", "People trust me"], ["N", "I found what others missed"], ["O", "Everything ran on time"], ["W", "My words changed someone’s mind"]] },
];

export const GOALS = [
  { name: "Know what to do after school", next: "intern" },
  { name: "Earn while I study", next: "client" },
  { name: "Get an internship", next: "intern" },
  { name: "Speak and write better", next: "speak" },
] as const;

export const HOURS = ["1 hour", "2 hours", "4 hours"];

/** The three best matches. Ties keep the order above. */
export function matchCareers(department: string, answers: (number | undefined)[]) {
  const count = (s: Style) => answers.filter((a, i) => a !== undefined && QUESTIONS[i]?.options[a]?.[0] === s).length;
  return CAREERS[department]
    .map((c, i) => ({ ...c, i, score: count(c.style) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .map((c) => ({ ...c, why: c.score ? `You like ${STYLE[c.style]}.` : "Also open to people from your course." }));
}
