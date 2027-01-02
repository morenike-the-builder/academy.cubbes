/**
 * ₦20,000 Hustle. Five trial days. Everyone gets the same days, so friends can compare.
 * Every person in it is made up. Prices are for the game, not real costs.
 */
export type Mood = "morning" | "noon" | "evening" | "dark" | "sunset";
export type Who = "none" | "seun" | "birthday" | "musa" | "amaka";
export type Effect = { cash?: number; fans?: number; demand?: number; price?: number; cost?: number; owed?: number };
export type Option = { text: string; note?: string; then: string; does: Effect };
export type Day = {
  title: string; mood: Mood; who: Who; says?: string; story: string[]; ask: string; options: Option[];
  /** How many people come by, before regulars and your choice. `luck` is the surprise. */
  base: number; luck: number; tomorrow: string;
};
export const START = { cash: 20000, fans: 6, price: 500, cost: 250 };

export const DAYS: Day[] = [
  {
    title: "Open for business", mood: "morning", who: "none", base: 20, luck: 4,
    story: ["Your aunt gave you ₦20,000 and her zobo recipe. “Don’t eat the money,” she said.", "Each bottle costs ₦250 to make. You sell it for ₦500. Zobo doesn’t keep, so anything left tonight is poured away."],
    ask: "Where will you sell?",
    options: [
      { text: "In the hostel corridor", note: "Free", then: "People smell it before they see you. Someone asks if it’s free. It is not free.", does: {} },
      { text: "At the faculty gate", note: "₦2,000 for a table", then: "The gate is busy from 8 am. The man renting you the table also wants a free bottle.", does: { cash: -2000, demand: 11 } },
      { text: "On WhatsApp status only", note: "Free, but slower", then: "Forty people view it. Nine reply “how much?” The price is in the picture.", does: { demand: -6, fans: 5 } },
    ],
    tomorrow: "Your roommate has been looking at your fridge.",
  },
  {
    title: "Roommate price", mood: "evening", who: "seun", says: "Guy, give me six. I’ll pay you on Friday. You know me now.", base: 21, luck: -4,
    story: ["Seun has friends coming over. He also still owes you for indomie from last semester."],
    ask: "What do you tell him?",
    options: [
      { text: "“Take it. Friday o.”", note: "You make six more, ₦1,500", then: "He hugs you. He tells everyone you’re the best roommate in the hostel.", does: { cash: -1500, fans: 2, owed: 6 } },
      { text: "“Two. And I’m writing it down.”", note: "You make two more, ₦500", then: "He laughs at your notebook. Then he signs it.", does: { cash: -500, fans: 1, owed: 2 } },
      { text: "“Cash only, my brother.”", then: "He says “wow” four times. By night, the whole corridor has heard.", does: { fans: -2 } },
    ],
    tomorrow: "A man in a very clean shirt will want 20 bottles. Quickly.",
  },
  {
    title: "The alert", mood: "noon", who: "birthday", says: "I’ve sent it. See the screen: successful. Please, they’re waiting for me.", base: 22, luck: 5,
    story: ["He wants 20 bottles for a birthday. That’s ₦10,000. He shows you his phone. Yours hasn’t made a sound."],
    ask: "He’s already reaching for the bag.",
    options: [
      { text: "Give him the bottles", note: "You make 20 for him, ₦5,000", then: "He’s gone before you finish saying happy birthday. You check your bank app at 3, at 5 and at 9. Nothing came. His screen was only a picture.", does: { cash: -5000, fans: -1 } },
      { text: "“Let me check my own app first.”", then: "He says the network is bad, and that he’ll come back. He doesn’t. Two people in the queue saw what you did, and quietly put away their phones.", does: { fans: 2 } },
      { text: "“Pay cash for what you can carry.”", then: "He goes quiet, finds ₦2,000 and leaves with four bottles. Nobody mentions a birthday again.", does: { cash: 1000 } },
    ],
    tomorrow: "They’re about to take light. You have a fridge full of zobo.",
  },
  {
    title: "No light", mood: "dark", who: "musa", says: "My gen dey. Put money for fuel, make we share am.", base: 26, luck: -3,
    story: ["No light since 6 am, and it’s the hottest day of the term. Everyone wants something cold. Your zobo isn’t cold any more.", "Musa next door has a small generator."],
    ask: "What’s the plan?",
    options: [
      { text: "Buy ice", note: "₦3,000", then: "You carry it across campus like a newborn baby. It works.", does: { cash: -3000, demand: 11 } },
      { text: "Share Musa’s generator", note: "₦4,500 for fuel", then: "Cold zobo, and a phone charging point. People pay ₦2,500 to charge, and buy a drink while they wait.", does: { cash: -2000, demand: 9, fans: 4 } },
      { text: "Sell it warm for ₦300", note: "Free", then: "“Is this tea?” someone asks. You say yes.", does: { price: 300, demand: -3, fans: -4 } },
    ],
    tomorrow: "Somebody else has started selling zobo. On your corridor.",
  },
  {
    title: "Amaka is selling too", mood: "sunset", who: "amaka", says: "₦400 only! Cold one! And I have straws.", base: 25, luck: 4,
    story: ["Amaka’s table is ten steps from yours. She has straws. You didn’t even think of straws."],
    ask: "How do you answer?",
    options: [
      { text: "Drop your price to ₦400", then: "You both sell a lot and earn very little. She waves at you. You don’t wave back.", does: { price: 400, demand: 7 } },
      { text: "Keep ₦500 and add free chin-chin", note: "₦50 more for each bottle", then: "People cross the corridor for chin-chin. One person asks to buy only the chin-chin.", does: { cost: 300, demand: 4, fans: 3 } },
      { text: "Walk over and talk to her", then: "You agree to buy ingredients together, so each bottle costs you ₦200. She takes the upper floors and you take the lower ones.", does: { cost: 200, demand: -3, fans: 1 } },
    ],
    tomorrow: "The faculty dinner wants 100 bottles by 6 pm. You have one fridge.",
  },
];
/** What happens on Friday with the bottles Seun took. */
export const SEUN: Record<number, { cash: number; text: string }> = {
  6: { cash: 1000, text: "It’s Friday. Seun pays for two bottles and says “the rest, month end”. You don’t ask which month." },
  2: { cash: 1000, text: "It’s Friday. Seun sees the notebook and pays for both bottles." },
};
export const ENDINGS = [
  { from: 0, name: "At least you have a story", text: "Your aunt will hear a different version of this week." },
  { from: 20000, name: "Still standing", text: "You didn’t eat the money. That’s already better than most of your hostel." },
  { from: 38000, name: "Hostel supplier", text: "People now save your number with “Zobo” as the surname." },
  { from: 50000, name: "Chairman of Cold Zobo", text: "Your aunt wants to know if you’re hiring." },
];
