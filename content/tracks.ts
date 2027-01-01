import { CAREERS } from "./careers";
import type { Track, TrackId } from "./types";

const withTuesday = (department: string, days: Record<string, string>) =>
  CAREERS[department].map((c) => ({ ...c, tuesday: days[c.name] }));

const accounting: Track = {
  id: "accounting",
  department: "Accounting",
  careers: withTuesday("Accounting", {
    "Financial analyst": "Compares this month’s sales with last year’s, then explains the difference to a manager.",
    "Internal auditor": "Checks a sample of receipts, asks staff questions and writes up what doesn’t match.",
    "Tax adviser": "Meets a shop owner, sorts their records and prepares a return.",
    "Fintech product associate": "Reads customer complaints about a payment app and tests a fix with the team.",
    "Business journalist": "Reads a company’s results, calls someone who understands them and writes 400 words.",
  }),
  licence: "Accounting and audit have professional exams from ICAN or ANAN. Tax has CITN.",
  job: "accounts officer",
  tasks: [
    "Enter supplier invoices",
    "Match bank payments to invoices",
    "Send payment reminders",
    "Draft the monthly figures",
    "Check receipts for errors",
    "Prepare staff salaries",
    "Prepare the monthly VAT return",
    "Build next quarter’s budget",
    "Explain the month’s figures to the manager",
    "Call a customer who has refused to pay",
    "Look into an odd payment and decide whether to report it",
    "Answer the auditors’ questions",
  ],
  aiList: [
    "Enter supplier invoices",
    "Match payments to invoices",
    "Send payment reminders",
    "File the sales tax return with the IRS",
    "Prepare staff salaries",
    "Approve loans for the bank’s customers",
    "Prepare the budget",
    "Make charts for the monthly report",
  ],
  aiWrong: [
    { index: 3, why: "The IRS is American. In Nigeria the tax is VAT, and it goes to the Nigeria Revenue Service." },
    { index: 5, why: "That is done inside a bank. It isn’t this person’s job." },
  ],
  aiMissing: "Calling customers, explaining figures and answering auditors.",
  inField: "Matching payments to invoices follows clear rules, so AI can do it. Calling a customer who has refused to pay needs a person.",
  sort: [
    { task: "Match bank payments to invoices", box: "ai", why: "Clear rules, and easy to check." },
    { task: "Send payment reminders to customers", box: "ai", why: "The same polite message, many times." },
    { task: "Prepare the monthly VAT return", box: "both", why: "AI can draft it. A person must check it before it is filed." },
    { task: "Call a customer who has refused to pay", box: "person", why: "It needs patience and judgement." },
    { task: "Explain the month’s figures to the manager", box: "both", why: "AI can draft the points. You answer the questions." },
  ],
  quick: {
    question: "AI drafts a payment reminder. The customer is the owner’s cousin, and his wife is in hospital. What should happen next?",
    best: "A person decides first, then edits or holds the message.",
  },
  day: {
    kind: "match",
    title: "Match the payments",
    intro: "A small supplier has sent five invoices. Five payments have come in. Work out what has happened to each invoice.",
    tables: [
      { caption: "Invoices sent", head: ["No.", "Customer", "Amount"], rows: [["101", "Ade Stores", "₦45,000"], ["102", "Bloom Foods", "₦120,000"], ["103", "Chidi Motors", "₦78,500"], ["104", "Dayo Prints", "₦32,000"], ["105", "Eko Fabrics", "₦60,000"]] },
      { caption: "Payments received", head: ["No.", "Name on the transfer", "Amount"], rows: [["1", "Ade Stores", "₦45,000"], ["2", "Bloom Foods", "₦100,000"], ["3", "Chidi Motors", "₦78,500"], ["4", "No name", "₦32,000"], ["5", "Ade Stores", "₦45,000"]] },
    ],
    choices: ["Paid", "Paid twice", "Part paid", "Confirm first", "Not paid"],
    items: [
      { label: "101 Ade Stores", answer: "Paid twice", why: "Two payments of ₦45,000 came in. Ask whether they want the extra money back or kept for their next order." },
      { label: "102 Bloom Foods", answer: "Part paid", why: "₦100,000 of ₦120,000 came in, so ₦20,000 is still to be paid." },
      { label: "103 Chidi Motors", answer: "Paid", why: "The name and the amount both match." },
      { label: "104 Dayo Prints", answer: "Confirm first", why: "₦32,000 came in with no name. It’s probably theirs, but ask before you mark it as paid." },
      { label: "105 Eko Fabrics", answer: "Not paid", why: "Nothing matches. ₦60,000 is still to be paid." },
    ],
    messagePrompt: "Write a short message to Bloom Foods about the money that is left.",
    example: "Good morning. Thank you for your payment of ₦100,000 for invoice 102. The invoice was ₦120,000, so ₦20,000 is still to be paid. Could you let us know when to expect it? If our record is wrong, please send us your receipt and we’ll check it.",
  },
  skills: {
    ai: [
      { name: "Check matched payments", how: "Match 20 payments by hand, then compare with AI’s answer" },
      { name: "Check accounts for errors", how: "Find the mistakes in one month of a small shop’s records" },
    ],
    both: [
      { name: "Explain figures simply", how: "Write five lines on a small shop’s month, then ask AI what is unclear" },
      { name: "Build a budget with AI", how: "Ask AI for a budget for a campus event, then correct it" },
    ],
    person: [
      { name: "Ask for money politely", how: "Practise the call with a friend three times" },
      { name: "Answer an auditor’s questions", how: "Ask a friend to question one page of my records" },
    ],
  },
  studyExample: {
    first: "On a normal day, an internal auditor checks a sample of payments and asks staff to explain anything that doesn’t match. They need to know accounting rules and how to ask questions calmly. They work in banks, large companies and government offices.",
    second: "A tax adviser meets business owners, sorts out their records and prepares their returns. They need to keep up with tax law and explain it simply. They work in tax firms or for themselves.",
    choice: "I want to test tax adviser first, because I like explaining things to people more than searching for mistakes.",
  },
};

const massComm: Track = {
  id: "mass-communication",
  department: "Mass Communication",
  careers: withTuesday("Mass Communication", {
    Copywriter: "Writes five versions of one headline, then tests which one people understand.",
    "Video producer": "Scouts a location, films two interviews and starts editing.",
    "Public relations officer": "Answers a reporter, drafts a statement and prepares the director for a meeting.",
    "Campaign manager": "Checks the budget, chases a late designer and reports the week’s results.",
    "Audience analyst": "Studies which programmes people stopped watching, and when.",
  }),
  licence: "Public relations has a professional body, NIPR. Advertising is regulated by ARCON.",
  job: "public relations officer",
  tasks: [
    "Collect news stories that mention the company",
    "Summarise a long report on one page",
    "Sort online comments into praise, questions and complaints",
    "Schedule the week’s posts",
    "Draft a press release",
    "Write captions for the week’s posts",
    "Draft the director’s speech",
    "Reply to customers’ questions online",
    "Plan the budget for an event",
    "Call a reporter and explain a story",
    "Advise the director after a public mistake",
    "Welcome guests and solve problems at an event",
  ],
  aiList: [
    "Collect news about the company",
    "Write press releases",
    "Schedule posts",
    "Get adverts approved by the FTC",
    "Write captions",
    "Read the evening news on television",
    "Plan the event budget",
    "Write a monthly report",
  ],
  aiWrong: [
    { index: 3, why: "The FTC is American. In Nigeria, ARCON regulates advertising." },
    { index: 5, why: "That is a newscaster’s job." },
  ],
  aiMissing: "Calling reporters, advising the director and meeting guests.",
  inField: "Collecting every story about a company is repetitive, so AI can do it. Calling a reporter who is upset needs a person.",
  sort: [
    { task: "Collect news stories that mention the company", box: "ai", why: "The same search, every day." },
    { task: "Sort 300 comments into praise, questions and complaints", box: "ai", why: "Clear groups, and you can check a sample." },
    { task: "Draft a press release", box: "both", why: "AI can draft it. A person must check every fact and name." },
    { task: "Call a reporter who printed something wrong", box: "person", why: "It depends on trust between two people." },
    { task: "Prepare the director’s speech", box: "both", why: "AI can suggest an outline. Someone who knows her must make it sound like her." },
  ],
  quick: {
    question: "AI drafts a cheerful post for 9 am. At 8:30 there is a serious accident near the company’s office. What should happen next?",
    best: "A person holds the post, then decides what to say.",
  },
  day: {
    kind: "write",
    title: "Write the statement",
    intro: "You work for a bakery. On Saturday, one of its vans hit a parked car. Nobody was hurt. The driver stopped and waited. The bakery will pay for the repair. Nobody knows the cause yet. People online are saying the driver was drunk, and you have no evidence either way.",
    maxWords: 80,
    avoid: [
      { words: ["drunk", "alcohol", "drinking"], say: "You’ve repeated the rumour. Leave it out of the statement, and tell the director about it separately." },
      { words: ["brake", "brakes", "caused by", "because the"], say: "You may have given a cause. Nobody knows it yet, so leave it out." },
    ],
    messagePrompt: "Write the bakery’s statement.",
    example: "On Saturday, one of our delivery vans hit a parked car. Nobody was hurt. Our driver stopped and stayed at the scene. We are sorry, and we will pay for the repair. We are finding out what happened and will share what we learn by Wednesday. If you saw the accident, please call us.",
    good: [
      "It says what happened first, in plain words.",
      "It apologises and says what the company will do.",
      "It leaves out the cause, because nobody knows it.",
      "It doesn’t repeat the rumour.",
    ],
  },
  skills: {
    ai: [
      { name: "Check a news summary", how: "Compare AI’s summary with the full story and list what it missed" },
      { name: "Check how AI sorts comments", how: "Sort 30 comments by hand, then compare with AI’s answer" },
    ],
    both: [
      { name: "Write a press release", how: "Write one for a campus event, and check every name and date" },
      { name: "Write a speech with AI", how: "Ask AI for an outline, then make it sound like the speaker" },
    ],
    person: [
      { name: "Speak to a reporter", how: "Call a campus journalist and explain one story" },
      { name: "Advise someone after a mistake", how: "Practise the conversation with a friend" },
    ],
  },
  studyExample: {
    first: "On a normal day, a copywriter writes several versions of one message and tests which one people understand. They need to write simply and know who is reading. They work in agencies, companies or for themselves.",
    second: "A campaign manager plans adverts, watches the budget and keeps designers and writers on time. They need to organise people and read results. They work in agencies and large brands.",
    choice: "I want to test campaign manager first, because I enjoy getting people to finish things together.",
  },
};

const microbiology: Track = {
  id: "microbiology",
  department: "Microbiology",
  careers: withTuesday("Microbiology", {
    "Quality control analyst": "Collects samples from a production line, tests them and holds a batch that fails.",
    "Public health officer": "Visits a community, explains how to keep water safe and records what people say.",
    "Food safety officer": "Inspects a kitchen, checks fridge temperatures and writes what must change.",
    "Health data analyst": "Cleans clinic records and maps where cases are rising.",
    "Science writer": "Reads a new study, calls the researcher and explains it in plain words.",
  }),
  licence: "Hospital laboratory testing is a separate profession, Medical Laboratory Science, with its own licence from MLSCN. A Microbiology degree alone doesn’t give it.",
  job: "quality control analyst",
  tasks: [
    "Copy machine readings into the daily log",
    "Draw a chart of the month’s results",
    "Remind staff when equipment is due for calibration",
    "Flag any result outside the limit",
    "Draft a test report",
    "Update a test procedure",
    "List possible causes of a failed batch",
    "Prepare papers for a NAFDAC visit",
    "Plan the week’s tests",
    "Collect samples on the production line, with the operators",
    "Decide whether to hold or release a batch, and explain why",
    "Tell the production manager that work must stop",
  ],
  aiList: [
    "Copy readings into the log",
    "Draw charts of results",
    "Write test reports",
    "Register the product with the FDA",
    "Keep the calibration records",
    "Prescribe antibiotics to patients",
    "Update test procedures",
    "File records",
  ],
  aiWrong: [
    { index: 3, why: "The FDA is American. In Nigeria, NAFDAC registers food, drugs and packaged water." },
    { index: 5, why: "That is a doctor’s job." },
  ],
  aiMissing: "Working with operators, stopping production and explaining a decision.",
  inField: "Copying readings into a log follows clear rules, so AI can do it. Telling a manager to stop production needs a person.",
  sort: [
    { task: "Copy machine readings into the daily log", box: "ai", why: "Clear rules, and easy to check against the machine." },
    { task: "Draw a chart of the month’s results", box: "ai", why: "The numbers are already there." },
    { task: "Write a test report", box: "both", why: "AI can draft it. The analyst checks it and signs." },
    { task: "Tell the production manager that work must stop", box: "person", why: "Someone must explain it and take responsibility." },
    { task: "Prepare papers for a NAFDAC visit", box: "both", why: "AI can list and format. A person must confirm each record is true." },
  ],
  quick: {
    question: "AI marks a batch as passed. You notice that one test result was never entered. What should happen next?",
    best: "A person holds the batch until the test is done.",
  },
  day: {
    kind: "match",
    title: "Release or hold?",
    intro: "Six batches of sachet water have been tested. In this exercise, a batch passes when its bacteria count is 100 or less and no coliforms are found. Decide what happens to each one.",
    tables: [
      { caption: "Test results", head: ["Batch", "Count per ml", "Coliforms"], rows: [["A", "12", "None found"], ["B", "95", "None found"], ["C", "140", "None found"], ["D", "20", "Found"], ["E", "Not entered", "None found"], ["F", "30", "None found"]] },
    ],
    choices: ["Release", "Release and watch", "Hold"],
    items: [
      { label: "Batch A", answer: "Release", why: "Both results are within the limit." },
      { label: "Batch B", answer: "Release and watch", why: "It passes, but it is close to the limit. Tell the manager." },
      { label: "Batch C", answer: "Hold", why: "The count is above the limit." },
      { label: "Batch D", answer: "Hold", why: "Coliforms were found, so report it at once. A low count doesn’t cancel that out." },
      { label: "Batch E", answer: "Hold", why: "A result is missing. Find it or repeat the test first." },
      { label: "Batch F", answer: "Release", why: "Both results are within the limit." },
    ],
    messagePrompt: "Write a short message to the production manager. Say what must be held, and why.",
    example: "Good morning. Please hold batches C, D and E. C is above the count limit, coliforms were found in D, and E has a missing result. D is the most urgent, so please stop anything from that batch leaving the factory. A, B and F can go, but B is close to the limit, so I’d like to check the line today.",
    note: "These limits are for practice only. Real work uses the current official standard and the company’s own procedure. Please don’t test samples at home.",
  },
  skills: {
    ai: [
      { name: "Check a data log", how: "Find the errors in a practice log of 50 readings" },
      { name: "Check a chart against its data", how: "Compare three AI charts with the numbers behind them" },
    ],
    both: [
      { name: "Write a test report", how: "Write one from practice results, then compare with AI’s draft" },
      { name: "Update a procedure", how: "Ask AI to simplify one lab procedure, then correct it with a lecturer" },
    ],
    person: [
      { name: "Explain a hard decision", how: "Tell a friend why a batch must be held, in one minute" },
      { name: "Work with people on site", how: "Ask a food seller how they keep food safe, and listen" },
    ],
  },
  studyExample: {
    first: "On a normal day, a quality control analyst collects samples, tests them and decides whether a batch can leave. They need careful lab habits and clear records. They work in food, drinks and medicine factories.",
    second: "A public health officer visits communities, explains how to stay safe and records what people say. They need to know how disease spreads and how to earn trust. They work for government and health organisations.",
    choice: "I want to test public health officer first, because I enjoy explaining science to people who never studied it.",
  },
};

export const TRACKS: Record<TrackId, Track> = {
  accounting,
  "mass-communication": massComm,
  microbiology,
};
export const TRACK_LIST = Object.values(TRACKS);
export const trackFor = (department?: string) => TRACK_LIST.find((t) => t.department === department);

/** First drafts for lesson 4. Students correct these with someone who does the job. */
export const CAREER_TASKS: Record<string, string[]> = {
  "Public relations officer": massComm.tasks,
  "Quality control analyst": microbiology.tasks,
  "Financial analyst": ["Collect sales and cost figures", "Update a spreadsheet of monthly results", "Draw charts for a report", "Compare this month with last year", "Build a forecast for next quarter", "Check a forecast for mistakes", "Study how a competitor is doing", "Write a short report for managers", "Work out if a new project makes money", "Ask a department why its costs went up", "Present the results to a manager", "Advise a manager on a difficult choice"],
  "Internal auditor": ["Choose a sample of payments to check", "Match receipts to records", "List records that are missing", "Read the company’s rules", "Test whether staff follow a rule", "Write up what doesn’t match", "Plan the next audit", "Draft a report", "Follow up on last year’s problems", "Interview staff about a payment", "Explain a problem to the person responsible", "Report a serious problem to the directors"],
  "Tax adviser": ["Collect a client’s records", "Add up sales and expenses", "Fill in a tax return", "Remind clients of a deadline", "Read a change in the tax law", "Work out what a client owes", "Check a return before it is filed", "Write a letter to the tax office", "Look for mistakes in old returns", "Explain a tax bill to a shop owner", "Meet a new client and ask about their business", "Speak for a client in a meeting with the tax office"],
  "Fintech product associate": ["Collect customer complaints in one place", "Sort complaints by problem", "Test a new feature on different phones", "Record how many people finish a payment", "Write up how a feature should work", "Write help messages for the app", "Compare the app with others", "Prepare notes for a launch", "Check a fix before it goes out", "Interview customers about a problem", "Agree with engineers on what to fix first", "Calm a customer whose money is missing"],
  "Business journalist": ["Read company announcements", "Collect prices and exchange rates", "Type up a recorded interview", "Check a figure against its source", "Draft a short news story", "Write a headline", "Explain a hard term simply", "Update an old story", "Plan stories for the week", "Call a company for a comment", "Interview a trader at the market", "Decide with the editor if a story is fair"],
  Copywriter: ["Read what customers say about a product", "Collect adverts from competitors", "Check spelling", "Resize text for different posts", "Write five versions of a headline", "Write a product description", "Write an email to customers", "Edit someone else’s draft", "Test which version works better", "Ask the client what they really want", "Present ideas to a team", "Explain why a line should stay"],
  "Video producer": ["Back up the day’s footage", "Add captions", "Cut out silences", "Label and sort clips", "Write a shot list", "Edit a first version", "Choose music that is allowed", "Plan the day’s schedule", "Work out a budget", "Help a nervous person speak on camera", "Direct the crew on location", "Agree changes with the client"],
  "Campaign manager": ["Record the week’s results", "Update the calendar", "Collect posts that are ready", "Check how much has been spent", "Write a brief for a designer", "Plan a campaign", "Choose where to advertise", "Write a report for the client", "Check that an advert follows the rules", "Chase a late designer", "Agree a price with a supplier", "Tell a client that a campaign isn’t working"],
  "Audience analyst": ["Download viewing figures", "Clean the data", "Draw charts", "Record when people stop watching", "Compare two programmes", "Write survey questions", "Look for patterns", "Write a summary for producers", "Check whether a sample is fair", "Interview viewers", "Present findings to a team", "Persuade a producer to change something"],
  "Public health officer": ["Record the day’s visits", "Count cases reported this week", "Map where cases are", "Order supplies", "Write a health message", "Plan a visit", "Prepare a report for the state", "Check records for gaps", "Study what caused an outbreak", "Speak to families about staying safe", "Ask a community leader for support", "Persuade someone to go to a clinic"],
  "Food safety officer": ["Record fridge temperatures", "Update a checklist", "File inspection reports", "Send reminders about inspections", "Inspect a kitchen", "Read a change in the rules", "Write what must change", "Study a complaint about food", "Plan the month’s inspections", "Train kitchen staff", "Tell an owner that their kitchen has failed", "Decide whether a kitchen must close"],
  "Health data analyst": ["Download clinic records", "Remove repeated records", "Fill in a weekly report", "Draw a map of cases", "Check figures that look wrong", "Compare two areas", "Explain what a chart shows", "Keep patients’ details private", "Build a form for clinics", "Call a clinic about missing records", "Present findings to health officers", "Advise where to send help first"],
  "Science writer": ["Find new studies", "Summarise a study", "Check the numbers in a draft", "Make a list of sources", "Explain a hard idea simply", "Write an article", "Choose a picture or chart", "Rewrite after an editor’s notes", "Check whether a claim is too strong", "Interview a researcher", "Ask a reader what was unclear", "Agree changes with an editor"],
};
