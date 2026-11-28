/* ==========================================================
   EVERYTHING YOU MIGHT WANT TO EDIT LIVES IN THIS FILE.
   Change text, words, clues, captions and the final note here.
   (Keep the quotes and commas as they are.)
   ========================================================== */
window.CONFIG = {
  // Names that rotate through the cheers and toasts
  hisNames: ["Shlok", "Shlokii", "baby", "dengsu"],
  herName: "bubble",

  startDate: "2025-06-05",         // the day it all became official
  title: "1.5 years of you & me",
  subtitle: "a little dive, a few games, one very big heart",

  // Drop your mp3 in the /music folder and put the file name here
  music: "music/cant-help-falling-in-love.mp3",

  /* ---------- PAGE 2: WORDLE (all 5 letters) ---------- */
  wordle: [
    { word: "CUTIE", hint: "What you are, according to me. Obviously." },
    { word: "KANDA", hint: "Mumbai-speak for a very tearful vegetable." },
    { word: "BUNNY", hint: "The ears I wore in our mirror selfie." },
    { word: "DENGS", hint: "Your nickname, but make it short." },
    { word: "HORNY", hint: "Bonus round. You know what. Zero chill. (5 letters)" }
  ],

  /* ---------- PAGE 3: MINI CROSSWORD ----------
     r = row, c = column (starting at 0), dir = "A" across / "D" down */
  crossword: {
    rows: 9, cols: 9,
    words: [
      { a: "LECLERC",  r: 6, c: 0, dir: "A", clue: "My celebrity crush. You've been warned." },
      { a: "ALOO",     r: 5, c: 3, dir: "D", clue: "What we say to each other that sounds like ILU." },
      { a: "TAMATAR",  r: 0, c: 5, dir: "D", clue: "Another thing we call each other. Red, round, silly." },
      { a: "KTM",      r: 4, c: 4, dir: "A", clue: "Your first girlfriend. Two wheels, zero feelings." },
      { a: "USTAADI",  r: 1, c: 2, dir: "A", clue: "My favourite place, where we ate on your first Mumbai trip." },
      { a: "BIRYANI",  r: 0, c: 8, dir: "D", clue: "Your love language, served on a plate." },
      { a: "ILOVEYOU", r: 8, c: 1, dir: "A", clue: "The only three words (well, eight letters) that matter." }
    ]
  },

  /* ---------- PAGE 4: KRILLION (our edition) ----------
     "accept" = answers that count as THE answer (spaces and punctuation are ignored).
     "commons" = what 'the rest of the ocean' says, with made-up percentages. */
  krillion: [
    {
      prompt: "Shlok's very first girlfriend (his words, not mine)",
      accept: ["ktm", "his bike", "bike", "ktm bike"],
      reveal: "KTM",
      commons: [{ a: "me", pct: 41 }, { a: "bike", pct: 3 }, { a: "ex", pct: 22 }, { a: "nobody", pct: 14 }, { a: "his phone", pct: 9 }]
    },
    {
      prompt: "A vegetable that secretly means \"I love you\"",
      accept: ["aloo", "potato", "tamatar", "tomato"],
      reveal: "ALOO (ilu!)",
      commons: [{ a: "onion", pct: 38 }, { a: "carrot", pct: 21 }, { a: "broccoli", pct: 12 }, { a: "mushroom", pct: 8 }, { a: "kanda", pct: 5 }]
    },
    {
      prompt: "The celebrity crush Bubble will never apologise for",
      accept: ["leclerc", "charles leclerc", "charles"],
      reveal: "Leclerc",
      commons: [{ a: "ryan gosling", pct: 29 }, { a: "timothee chalamet", pct: 24 }, { a: "pedro pascal", pct: 17 }, { a: "tom holland", pct: 11 }, { a: "shlok", pct: 6 }]
    },
    {
      prompt: "The place in Mumbai Bubble dragged you to eat on your first visit",
      accept: ["ustaadi", "ustadi", "ustaad"],
      reveal: "Ustaadi",
      commons: [{ a: "bademiya", pct: 26 }, { a: "britannia", pct: 19 }, { a: "leopold", pct: 16 }, { a: "mcdonalds", pct: 12 }, { a: "vada pav", pct: 9 }]
    }
  ],

  /* ---------- PAGE 5: MEMORY MATCH (photo numbers 1-10) ---------- */
  match: [6, 1, 9, 8, 4, 10],

  /* ---------- PAGE 6: BUBBLE POP, reasons I love you ---------- */
  reasons: [
    "You laugh with your eyes closed, and the whole room softens.",
    "You hold me like I'm fragile and fireproof at the same time.",
    "Biryani. Look, it's a love language. Yours.",
    "Your curls. That's it. That's the whole reason. (Okay it isn't, but still.)",
    "You made Mumbai feel small the day you came to meet me.",
    "You call me bubble and somehow everything feels lighter.",
    "Aloo. (You know.)",
    "You chose me while KTM is still technically your first girlfriend. Respect.",
    "You wore the antlers for the mirror selfie. No questions asked.",
    "You're my favourite person to be quiet with.",
    "You make the distance feel like a very long hug.",
    "Tamatar. Still not sorry."
  ],

  /* ---------- PAGE 7: PHOTO REEF (captions are yours to rewrite) ---------- */
  gallery: [
    { n: 6,  cap: "Salt on the rocks, you in my arms" },
    { n: 1,  cap: "The flower in your hair. Obsessed." },
    { n: 9,  cap: "Bunny ears and antlers, my kind of date" },
    { n: 8,  cap: "The way you look at me when I'm laughing" },
    { n: 10, cap: "Lost in the crowd, found in you" },
    { n: 4,  cap: "Food court. Best view of the year." },
    { n: 3,  cap: "Matching jackets, matching heartbeat" },
    { n: 7,  cap: "Pink shirt, pink pillow, pink cheeks" },
    { n: 2,  cap: "Dim lights, brightest smile" },
    { n: 5,  cap: "Quiet. Warm. Home." }
  ],

  /* ---------- PAGE 8: THE FINAL NOTE (edit freely!) ---------- */
  noteTitle: "Happy 1.5 years, Shlok",
  note: [
    "We met on 8th May at a Green Square party, in a crowd with no idea what it was about to turn into.",
    "Since then you've been the soft place I land. You came to Mumbai, I dragged you to Ustaadi, we found the sea together, and somehow the distance between Mumbai and Bangalore started to feel like a very long hug.",
    "You are my dengsu, my baby, my favourite aloo. You make me laugh until my eyes close, and you hold me like I'm something worth keeping.",
    "Eighteen months and I'd still choose every single day with you. Like the song says, I can't help falling in love with you."
  ],
  signoff: "Forever yours, your bubsu"
};
