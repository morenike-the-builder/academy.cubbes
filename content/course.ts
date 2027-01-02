import type { Box } from "./types";

export type Help = { hint: string; mistake: string; check: string };

export const BOXES: Record<Box, { name: string; short: string; text: string }> = {
  ai: { name: "AI does it", short: "AI", text: "Clear rules, lots of repetition, easy to check." },
  both: { name: "We share it", short: "Both", text: "AI drafts. A person checks and decides." },
  person: { name: "A person does it", short: "Person", text: "Trust, judgement, or a difficult conversation." },
};
export const BOX_ORDER: Box[] = ["ai", "both", "person"];

export type CourseId = "path" | "client" | "intern" | "speak";
export type PartId = "l1" | "l2" | "l3" | "p1" | "l4" | "l5" | "p2" | "i1" | "i2" | "i3" | "ip1" | "i4" | "i5" | "ip2";
export type Part = { id: PartId; course: CourseId; kind: "lesson" | "project"; n: number; week: 1 | 2; title: string; text: string; minutes: number; href: string; saved: string; help: Help };

/** Find Your Path */
export const PARTS: Part[] = [
  { id: "l1", course: "path", kind: "lesson", n: 1, week: 1, title: "Careers you haven’t heard of", text: "See where your course can lead, and pick two.", minutes: 15, href: "/learn/1", saved: "Two careers to test",
    help: { hint: "Cover the title and read only the Tuesday.", mistake: "Choosing the one that sounds most important.", check: "Could you tell a friend what this person did today?" } },
  { id: "l2", course: "path", kind: "lesson", n: 2, week: 1, title: "What a job is made of", text: "List the 12 tasks behind one job.", minutes: 15, href: "/learn/2", saved: "What one job is made of",
    help: { hint: "What lands on their desk? Who is waiting for them?", mistake: "Writing duties, such as “manage finances”, instead of actions.", check: "Could you film someone doing each one?" } },
  { id: "l3", course: "path", kind: "lesson", n: 3, week: 1, title: "Who does it: AI, you, or both?", text: "Sort five tasks and get feedback.", minutes: 15, href: "/learn/3", saved: "Five tasks, sorted",
    help: { hint: "Ask who takes the blame if it goes wrong.", mistake: "Putting everything that uses a computer under AI.", check: "Can you give a reason for each box?" } },
  { id: "p1", course: "path", kind: "project", n: 1, week: 1, title: "Compare two careers", text: "Write one page on two careers that interest you.", minutes: 60, href: "/project/1", saved: "Two careers, compared",
    help: { hint: "Compare an ordinary Tuesday, not the best day.", mistake: "Writing only about pay. Write about the work too.", check: "Could a friend tell the two jobs apart from your page?" } },
  { id: "l4", course: "path", kind: "lesson", n: 4, week: 2, title: "Ask someone who does the job", text: "Check your list with a real person.", minutes: 15, href: "/learn/4", saved: "Twelve tasks in the job I want",
    help: { hint: "Ask one person you already know to introduce you.", mistake: "Asking “Is it a good job?” You’ll get an opinion, not the work.", check: "Did you change at least one thing on your list?" } },
  { id: "l5", course: "path", kind: "lesson", n: 5, week: 2, title: "Try it for one day", text: "Do one small task from the job yourself.", minutes: 15, href: "/learn/5", saved: "First piece of work",
    help: { hint: "Look for the item that doesn’t fit before you do the easy ones.", mistake: "Guessing when information is missing. Say that it’s missing.", check: "Could your manager act on your message without calling you?" } },
  { id: "p2", course: "path", kind: "project", n: 2, week: 2, title: "Make your skills plan", text: "Choose three skills, set dates, and get your career card.", minutes: 60, href: "/project/2", saved: "Skills plan with dates",
    help: { hint: "Choose the smallest piece you could practise this week.", mistake: "Writing “get better at Excel”. Say what you’ll do and by when.", check: "On the date, will you be able to say yes or no to “Did I do it?”" } },
];
/** Get Your First Internship */
export const INTERN_PARTS: Part[] = [
  { id: "i1", course: "intern", kind: "lesson", n: 1, week: 1, title: "You’re the one choosing", text: "Three students wrote in. Choose who to call.", minutes: 15, href: "/internship/1", saved: "What I’m looking for",
    help: { hint: "Imagine you have one minute for each message.", mistake: "Choosing the politest message. Polite isn’t the same as useful.", check: "Could you say in one line what you want, and when?" } },
  { id: "i2", course: "intern", kind: "lesson", n: 2, week: 1, title: "Turn what you’ve done into proof", text: "Write three lines, even if you’ve never had a job.", minutes: 15, href: "/internship/2", saved: "Three things I’ve done",
    help: { hint: "Start with an action, such as “Taught”, “Sold” or “Tested”. Then add a number.", mistake: "Writing what you are, such as “hardworking”, instead of what you did.", check: "Could someone ask you a question about each line?" } },
  { id: "i3", course: "intern", kind: "lesson", n: 3, week: 1, title: "Find places to apply", text: "Look in three places, and spot the fake offers.", minutes: 15, href: "/internship/3", saved: "Places I can apply to",
    help: { hint: "Who near you already does the work you’re studying?", mistake: "Waiting for an advert. Many places don’t post one.", check: "Is there a way to reach each place on your list?" } },
  { id: "ip1", course: "intern", kind: "project", n: 1, week: 1, title: "Your CV, and ten places", text: "Make a one-page CV and finish your list.", minutes: 60, href: "/internship/project-1", saved: "My one-page CV",
    help: { hint: "Use your three lines from lesson 2. They’re the most important part.", mistake: "Filling space with hobbies. Short is fine.", check: "Could a stranger call you about it today?" } },
  { id: "i4", course: "intern", kind: "lesson", n: 4, week: 2, title: "Write a message they’ll answer", text: "Cut a weak message, then write your own.", minutes: 15, href: "/internship/4", saved: "My message",
    help: { hint: "Read it out loud. If you run out of breath, it’s too long.", mistake: "Sending the same message to every place.", check: "If you change the company’s name, does the message stop making sense? Good." } },
  { id: "i5", course: "intern", kind: "lesson", n: 5, week: 2, title: "Get ready for the interview", text: "Answer three questions, and prepare one of your own.", minutes: 15, href: "/internship/5", saved: "My interview answers",
    help: { hint: "Use the three lines from your CV. You already know those stories.", mistake: "Learning an answer by heart. It sounds like reading.", check: "Did you say it out loud to someone?" } },
  { id: "ip2", course: "intern", kind: "project", n: 2, week: 2, title: "Apply to three places", text: "Send three applications, and plan your follow-ups.", minutes: 60, href: "/internship/project-2", saved: "Three applications sent",
    help: { hint: "Send the first one now. The second is easier.", mistake: "Waiting for one reply before you send the next.", check: "Do you know which day to follow up with each one?" } },
];
export const ALL_PARTS = [...PARTS, ...INTERN_PARTS];
export const partsOf = (course: CourseId) => ALL_PARTS.filter((p) => p.course === course);
export const part = (id: PartId) => ALL_PARTS.find((p) => p.id === id)!;

export const INTERVIEW = [
  "What did you do at work yesterday, from morning to evening?",
  "Here is my list. Which task is wrong, and what is missing?",
  "Which part of the work do you now do with AI or other software?",
  "What do you still prefer to do yourself, and why?",
  "Tell me about a mistake a beginner made. What did they miss?",
  "If you were in my level today, what would you practise first?",
];

export const LAST_QUESTIONS = (department: string) => [
  { q: "Which task did you change your mind about, and why?", nudge: "Which task, exactly? What did you see or hear?" },
  { q: `A friend says AI will finish ${department}. What do you say?`, nudge: "Give your friend one thing AI does and one thing a person keeps." },
  { q: "What will you do this week, not this year?", nudge: "On which day? What will you have when you finish?" },
];

export const COURSES: { id: CourseId; slug: string; name: string; text: string; make: string; photo: string; alt: string; open: boolean }[] = [
  { id: "path", slug: "find-your-path", name: "Find Your Path", text: "See where your course can lead, test two careers, and make a plan.", make: "A page comparing two careers, and a skills plan", photo: "library.jpg", alt: "A young man at a library table with a laptop", open: true },
  { id: "client", slug: "first-client", name: "Get and Keep Your First Client", text: "Turn something you can do into a service, and offer it to real people.", make: "An offer page, sent to five real people", photo: "client.jpg", alt: "A young man working on a laptop", open: false },
  { id: "intern", slug: "first-internship", name: "Get Your First Internship", text: "Find places to apply, write to them well, and prepare for the interview.", make: "A one-page CV and three applications", photo: "lab.jpg", alt: "A smiling young person in a lab coat working with a flask", open: true },
  { id: "speak", slug: "say-it-clearly", name: "Say It Clearly", text: "Write messages people answer, and speak with confidence in class and at work.", make: "Better messages and a two-minute talk", photo: "speak.jpg", alt: "A young woman smiling while she talks on the phone", open: false },
];
