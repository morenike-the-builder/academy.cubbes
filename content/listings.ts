import type { Listing } from "@/lib/opportunities";

/**
 * Real opportunities. AI read each organisation's own page on 2 January 2027 and wrote these.
 * They say "Found by AI" until a person at Cubbes has opened the official page.
 *
 * When a person has opened the official page and confirmed it, change found({ to checked("2027-01-05", { with the day they checked.
 * Listings disappear by themselves after they close. Quotes are the page's own words.
 */
const UNDERGRADS = ["100 level", "200 level", "300 level", "400 level", "500 level"];
const GRADS = ["Graduate or NYSC"];
const found = (l: Omit<Listing, "status">): Listing => ({ ...l, status: "found" });
/** A person opened the official page on this day, and confirmed the deadline, the rules and that it's free. */
const checked = (checkedAt: string, l: Omit<Listing, "status">): Listing => ({ ...l, status: "checked", checkedAt });

export const LISTINGS: Listing[] = [
  checked("2027-01-02", {
    id: "renaissance-internship-2027", title: "2027 internship programme", org: "Renaissance Africa Energy Company", kind: "Internships", places: ["Port Harcourt"],
    about: "A full-time internship for students doing industrial training (IT or SIWES). Groups start in February, June and September 2027. The form also lets you ask for Lagos, Abuja or Warri.",
    who: "Full-time undergraduates in engineering, geosciences, computing, sciences, social sciences, arts or business.",
    levels: UNDERGRADS, departments: ["Accounting", "Microbiology", "Mass Communication", "Computer Science", "Engineering", "Another course"],
    skills: [], needs: ["A signed SIWES recommendation letter from your school"], steps: ["Ask your department for a signed SIWES letter", "Update your CV", "Fill in the form on their page"],
    ownRule: "only for Nigerian citizens whose school has approved them for IT or SIWES.",
    url: "https://renaissanceafricacom.careers.flair.hr/positions/a2dTY000009LXevYAG", closes: "2027-01-17", course: "intern",
    facts: [{ name: "Closes", value: "2027-01-17", quote: "Application Closing Date: 17th January 2027" }, { name: "Cost", value: "Free", quote: "Renaissance does not charge applicants at any stage" }],
  }),
  checked("2027-01-02", {
    id: "femi-bewaji-scholarship", title: "Undergraduate scholarship", org: "Femi Bewaji Foundation", kind: "Scholarships", places: [],
    about: "Pays tuition and compulsory fees, up to ₦350,000 a year for two sessions. They’ll choose 12 students. It doesn’t cover accommodation, books or food.",
    who: "Students at public universities, from 200 level up, with a CGPA of at least 3.0 out of 4.0 (or equal) and a family income under ₦3 million a year.",
    levels: UNDERGRADS.slice(1), departments: [], skills: [], needs: ["Your latest results, and proof that your family needs help"],
    steps: ["Get your latest results", "Get proof of your family’s income, or a letter from the Bursar", "Fill in the form on their page"],
    ownRule: "only for Nigerian citizens living in Nigeria, aged 15 to 24, with no other scholarship for the same fees.",
    url: "https://www.femibewajifoundation.org/programs/undergraduate", closes: "2027-01-08", course: "speak",
    facts: [{ name: "Closes", value: "2027-01-08", quote: "Application deadline 8 January 2027" }, { name: "Cost", value: "Free", quote: "Applying is completely free" }],
  }),
  checked("2027-01-02", {
    id: "aspire-leaders-2027", title: "Aspire Leaders Program", org: "Aspire Institute", kind: "Fellowships", places: ["Online"],
    about: "Six weeks of free online leadership training, about 3 to 5 hours a week. This group runs from 21 January to 4 March. The certificate is free, and they also sell an optional $5 version.",
    who: "University students and graduates who come from a low-income home, or are the first in their family to go to university.",
    levels: [], departments: [], skills: ["Public speaking"], needs: [], steps: ["Update your CV", "Fill in the form on their page"],
    ownRule: "only for people aged 18 to 29.", url: "https://www.aspireleaders.org/program/aspire-leaders-program/", closes: "2027-01-10", course: "speak",
    facts: [{ name: "Closes", value: "2027-01-10", quote: "Close January 10, 2027" }, { name: "Cost", value: "Free", quote: "No application fee. No tuition. No catch." }],
  }),
  found({
    id: "jp-wonders-scholarship-2027", title: "JP Wonders Scholarship", org: "Ibrahim Impact Foundation", kind: "Scholarships", places: [],
    about: "Up to ₦300,000 for undergraduates with very good results. This is the foundation’s first award.",
    who: "Undergraduates at a recognised school in Nigeria with a CGPA of 3.9 to 5.0, on the 5.0 scale.",
    levels: UNDERGRADS, departments: [], skills: ["Writing reports"], needs: ["Your latest results, proof that you’re enrolled, and a statement of 200 to 600 words"],
    steps: ["Get your latest results", "Write your statement in your own words", "Fill in the form on their page"],
    ownRule: "you need a CGPA of at least 3.9 out of 5.0.", url: "https://www.ibrahimimpactfoundation.com/scholarships", closes: "2027-02-15", course: "speak",
    facts: [{ name: "Closes", value: "2027-02-15", quote: "Applications close 15 February at 11:59pm Lagos time" }, { name: "Cost", value: "We couldn’t confirm this", quote: "" }],
  }),
  found({
    id: "wmi-scholars-2027", title: "WMI Scholars Program", org: "Wells Mountain Initiative", kind: "Scholarships", places: [],
    about: "Pays part of your school fees while you study in your own country. They choose about 5 in every 100 people who apply.",
    who: "People doing their first degree, or about to start one, with good grades and some volunteer experience.",
    levels: UNDERGRADS, departments: [], skills: ["Organising events"], needs: ["Two recommendation letters, and your secondary school results"],
    steps: ["Ask two people for recommendation letters", "List your volunteer work, with dates", "Write your essays yourself, because they reject copied and AI-written work", "Fill in the form on their page"],
    ownRule: "only for people aged 35 or younger on 1 August 2027, who will do 100 hours of community service a year.", url: "https://www.wellsmountaininitiative.org/prospective-scholars/", closes: "2027-03-01", course: "speak",
    facts: [{ name: "Closes", value: "2027-03-01", quote: "March 1, 2027 – The 2027 WMI Scholars Program application deadline" }, { name: "Cost", value: "Free", quote: "NO FEES required to submit a scholarship application" }],
  }),
  checked("2027-01-02", {
    id: "fate-yeip-2027", title: "Youth Entrepreneurship Incubation Programme", org: "FATE Foundation and Citi Foundation", kind: "Fellowships", places: ["Lagos"],
    about: "Six free months of business training and mentoring, from March to August 2027, with a chance to get a grant. Some sessions are online.",
    who: "Young people in Lagos State who have a business or plan to start one.",
    levels: [], departments: [], skills: ["Bookkeeping"], needs: ["To finish their free money course on WhatsApp first"],
    steps: ["Finish their free WhatsApp course", "Write down your business idea", "Fill in the form on their page"],
    ownRule: "only for people aged 18 to 35 who live in Lagos State.", url: "https://yeip.fatefoundation.org/", closes: "2027-01-16", course: "path",
    facts: [{ name: "Closes", value: "2027-01-16", quote: "Applications Close January 16, 2027" }, { name: "Cost", value: "Free", quote: "100% Free Programme" }],
  }),
  found({
    id: "sap-young-professionals-2027", title: "Young Professionals Program Nigeria", org: "SAP", kind: "First jobs", places: ["Online"],
    about: "Two free months of training and SAP certificates, starting by the end of January. They introduce you to companies that use SAP, but they don’t promise a job.",
    who: "Graduates in business administration, information systems, engineering, data science, AI or something close to these.",
    levels: GRADS, departments: ["Computer Science", "Engineering", "Another course"], skills: [], needs: ["A CV, and strong internet at home"],
    steps: ["Update your CV", "Fill in the form on their page"],
    ownRule: "only for people without a full-time job who are free from 9am to 6pm, Monday to Friday, for two months.", url: "https://careers.sap.com/job/Lagos-SAP-Young-Professionals-Program-Nigeria-2027-101001/1460618933/", hideAfter: "2027-01-24", course: "intern",
    facts: [{ name: "Closes", value: "The page doesn’t say", quote: "The program will commence by end of January 2027" }, { name: "Cost", value: "Free", quote: "a free initiative delivered by the Digital Skills Center of SAP" }],
  }),
  found({
    id: "nnpc-totalenergies-masters-2027", title: "Master’s scholarship in France", org: "NNPC Limited and TotalEnergies", kind: "Scholarships", places: [],
    about: "A full scholarship for a master’s degree in management science, engineering or geosciences at a university in France.",
    who: "Graduates with at least a Second Class Upper, who finished their degree in the last five years and have completed NYSC.",
    levels: GRADS, skills: [], needs: ["Your degree result and NYSC certificate"],
    steps: ["Find your degree result and NYSC certificate", "Read their application guide", "Fill in the form on their page"],
    ownRule: "only for Nigerians with a Second Class Upper or better who have completed NYSC.", url: "https://csr-ngscholarship.totalenergies.com/scholarships/tis", closes: "2027-01-31", course: "speak",
    facts: [{ name: "Closes", value: "2027-01-31", quote: "Closes: 31 January 2027" }, { name: "Cost", value: "Free", quote: "Scholarship applications are completely free." }],
  }),
  checked("2027-01-02", {
    id: "icsi-youth-fellowship-2027", title: "ICSI Youth Fellowship", org: "Lagos Business School", kind: "Fellowships", places: ["Lagos", "Online"],
    about: "Training and mentoring for young people who want to make Nigeria’s justice system fairer. At least one project gets ₦1 million.",
    who: "Young Nigerians who have already worked on justice, legal aid or human rights for at least two years.",
    skills: ["Writing reports"], needs: ["Four short essays, your CV and a valid ID"], steps: ["Write your four essays", "Update your CV", "Fill in the form on their page"],
    ownRule: "only for people aged 18 to 35 with at least two years of work on justice or human rights in Nigeria.", url: "https://icsi.lbs.edu.ng/2027-icsi-youth-fellowship/", closes: "2027-01-08", course: "speak",
    facts: [{ name: "Closes", value: "2027-01-08", quote: "Applications close on Friday, 8 January 2027" }, { name: "Cost", value: "Free. Our team confirmed this", quote: "" }],
  }),
];
