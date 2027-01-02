/**
 * Get Your First Internship. One made-up student, Halima Yusuf, goes through the whole course.
 * Clearwell Drinks and everyone in the story are made up.
 */
export const HALIMA = {
  name: "Halima Yusuf",
  headline: "Microbiology student looking for a six-month lab internship from June",
  contact: "Ibadan. 0800 000 0000. halima@example.com",
  education: "BSc Microbiology, 300 level. Expected to finish in 2028.",
  proofs: [
    "Tested 24 water samples from six hostels for a class project, and recorded every result in one table.",
    "Collected lab coat money from 86 classmates as class rep, and paid the supplier on time.",
    "Kept stock records for my aunt’s drinks shop every Saturday for two years.",
  ],
  skills: "Preparing samples, keeping records, Excel tables. I speak English, Hausa and Yoruba.",
  referee: "Mrs Ngozi Eze, class adviser. Phone number on request.",
  message: "Good morning, Mrs Salami. My name is Halima Yusuf, and I’m a 300 level Microbiology student. I saw that Clearwell Drinks tests its drinks at the Ibadan factory. Last term I tested 24 water samples from six hostels for a class project, so I’m used to careful records. I’m looking for a six-month internship from June. May I send you my CV, or is there someone else I should write to? Thank you. Halima, 0800 000 0000",
};

/** Lesson 1: the learner is the one choosing. */
export const INBOX = [
  { from: "Tobi", text: "Good day sir/ma. I am a hardworking and passionate student seeking any available opportunity in your reputable organisation. Kindly find my CV attached. God bless.", say: "Polite, but it could go to any company. Mrs Salami still doesn’t know what Tobi studies, what he can do, or when he’s free." },
  { from: "Halima", text: HALIMA.message, say: "Yes. In one minute, Mrs Salami knows who Halima is, what she has done and what she wants. Halima also asks a question that’s easy to answer." },
  { from: "Femi", text: "Hi, pls is there vacancy for IT? I need it urgently", say: "Mrs Salami would have to ask five questions before she could help. She’s busy, so she won’t." },
];
export const WHY_CALLED = [
  ["She wrote to one company", "She says what Clearwell does, so it’s clear she looked."],
  ["She gave proof", "24 samples and six hostels. Nobody has to trust the word “hardworking”."],
  ["She asked one easy question", "“May I send you my CV?” takes ten seconds to answer."],
];

/** Lesson 2 */
export const PROOF_QUIZ = [
  { text: "I was responsible for class activities.", say: "What did you do? Nobody can picture it." },
  { text: "Hardworking, honest and a good team player.", say: "Anyone can write this. It’s an opinion, not something you did." },
  { text: "Collected lab coat money from 86 classmates, and paid the supplier on time.", say: "Yes. It says what she did, how big it was, and how it ended." },
];
export const PROOF_IDEAS = [
  { name: "Class rep or a department role", ask: "What did you organise? For how many people?" },
  { name: "A class project", ask: "What did you make, test or find out? How many?" },
  { name: "A family shop or business", ask: "What did you look after? For how long?" },
  { name: "Church or mosque work", ask: "What did you run? How often?" },
  { name: "Something you sell", ask: "What do you sell? How many customers?" },
  { name: "Teaching someone", ask: "Who did you teach? What could they do afterwards?" },
  { name: "Sport, music or a club", ask: "What did you organise or win? With how many people?" },
];

/** Lesson 3: real offer or not. */
export const OFFERS = [
  { text: "“Pay ₦5,000 to book your interview slot. Slots are limited.”", ok: false, why: "Real employers don’t charge for interviews, forms or training. “Limited” is there to rush you." },
  { text: "“Come to our office on Tuesday at 10 am with your school ID and your school’s letter.”", ok: true, why: "A normal request. Look up the office address yourself before you go." },
  { text: "“Congratulations! You’ve been selected.” You never applied.", ok: false, why: "Nobody chooses a person they’ve never heard from." },
  { text: "“Send your BVN and a photo of your bank card, so we can prepare your stipend.”", ok: false, why: "Nobody needs your BVN or card to pay you. Once you have a place, an account number is enough." },
  { text: "“Please complete this short writing test by Friday.” It came from the company’s own email address.", ok: true, why: "Short tests are common. If they ask for days of free work, ask questions first." },
];
export const LOOK = [
  ["Places that are advertising", "Open Opportunities. We show what’s open now and what each one asks for."],
  ["Places that aren’t advertising", "Many small companies don’t post their internships. Write down who does your kind of work near you, such as labs, clinics, schools, radio stations and accounting firms."],
  ["People you know", "Ask final-year students where they did their IT. Ask a lecturer, a family friend, or someone at your church or mosque who works there."],
];

/** Lesson 4 */
export const PARTS_OF_MESSAGE = [
  ["Who you are", "Your name, course and level."],
  ["Why this place", "One true thing about what they do."],
  ["Your proof", "One line from lesson 2."],
  ["One easy question", "May I send my CV?"],
];
/** Halima's first draft. Two lines don't help the reader. */
export const DRAFT = [
  { text: "My name is Halima Yusuf, and I’m a 300 level Microbiology student.", cut: false },
  { text: "I have always been passionate about working in a dynamic environment.", cut: true },
  { text: "I saw that Clearwell Drinks tests its drinks at the Ibadan factory.", cut: false },
  { text: "Last term I tested 24 water samples from six hostels.", cut: false },
  { text: "I know you are very busy and may not read this, but please help me.", cut: true },
  { text: "May I send you my CV?", cut: false },
];

/** Lesson 5 */
export const QUESTIONS = [
  { q: "Tell us about yourself.", tip: "Say what you study, one thing you’ve done, and why you’re there. Stop after a minute.", halima: "I’m in my third year of Microbiology. Last term I tested water from six hostels, and two samples had a problem we had to report. I enjoyed that part, so I’d like to see how a factory does it every day." },
  { q: "Tell us about a time something went wrong.", tip: "Choose something small and true. Say what happened, what you did, and what you do differently now.", halima: "When I collected lab coat money, two people said they had paid and I had no record. I checked with both of them and found one payment. Now I write a receipt every time." },
  { q: "Why do you want to work here?", tip: "Name something this place does. Don’t say “to gain experience” and stop there.", halima: "You make drinks that people in my hostel buy. I’ve only tested samples in a school lab, and here I’d learn what happens when a batch fails." },
];
export const ASK_THEM = [
  "What would I work on in my first two weeks?",
  "Who would I learn from?",
  "What does a good intern do here?",
  "Is there a stipend, or help with transport?",
];
export const BEFORE_YOU_GO = [
  "Look up the address yourself, and call the office number on their website or signboard.",
  "Tell someone where you’re going and when you’ll be back.",
  "Take your CV, your school ID and your school’s letter.",
  "Arrive ten minutes early. Save the number in case you’re late.",
  "Say your answers out loud to a friend. Once isn’t enough.",
];
