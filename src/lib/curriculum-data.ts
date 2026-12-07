export type AcademyModuleId =
  | 'module-1'
  | 'module-2'
  | 'module-3'
  | 'module-4'
  | 'module-5'
  | 'module-6';

export type InteractiveLabType =
  | 'cd1-copy-paste'
  | 'l3-audio-sync'
  | 'r5-tfng-split'
  | 'wt1-report-lab'
  | 'wt2-examiner-vision'
  | 's1-phonetic-mirror'
  | 'bg1-article-fixer'
  | 'wt2-question-types';

export interface MasteryQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AcademyLesson {
  id: string;
  code: string;
  moduleId: AcademyModuleId;
  moduleTitle: string;
  title: string;
  subtitle: string;
  xpReward: number;
  estimatedMinutes: number;
  snapshot: {
    moduleName: string;
    targetAudienceOrImpact: string;
    coreObjective: string;
    mechanicsSummary: string;
    comparisonTable?: {
      headers: [string, string, string, string];
      rows: [string, string, string, string][];
    };
    ergonomicsSteps: {
      title: string;
      detail: string;
    }[];
  };
  conceptsAndTraps: {
    intro: string;
    traps: {
      title: string;
      badge: string;
      problem: string;
      takeaway: string;
    }[];
    strategySteps: {
      step: string;
      title: string;
      description: string;
    }[];
  };
  interactiveLab: {
    type: InteractiveLabType;
    title: string;
    instructions: string;
  };
  banglaPitfall: {
    alertTitle: string;
    rootProblem: string;
    consequence: string;
    fixSummary: string;
    comparisons: {
      wrongOrTrap: string;
      whyOrContext: string;
      band9Fix: string;
    }[];
  };
  masteryGate: {
    passingScorePercent: number;
    questions: MasteryQuestion[];
  };
}

export { BANNED_CLICHES_DICTIONARY, type BannedClicheItem } from '@/lib/banned-cliches';

export { TOP_10_LETHAL_SPELLINGS, type LethalSpellingItem } from '@/lib/lethal-spellings';

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: 'cd-1',
    code: 'CD-1',
    moduleId: 'module-1',
    moduleTitle: 'Module 1: CD-IELTS Orientation',
    title: 'The Mechanical Shift — Paper vs. Computer-Delivered IELTS',
    subtitle:
      'Eliminate interface anxiety, avoid answer-transfer errors, and use keyboard and mouse shortcuts so no time is lost to the interface.',
    xpReward: 50,
    estimatedMinutes: 12,
    snapshot: {
      moduleName: 'General Onboarding / CD-IELTS Mechanics',
      targetAudienceOrImpact:
        'Bangladeshi candidates transitioning from SSC/HSC paper-based exam habits.',
      coreObjective:
        'Master the locked CD-IELTS interface, 2-minute Listening check window, split-screen Reading, and live word counters.',
      mechanicsSummary:
        'The official British Council & IDP computer test interface behaves differently from a regular web page. Knowing how split-screen scrolling, Tab navigation, and Ctrl+C / Ctrl+V work saves valuable minutes in every module.',
      comparisonTable: {
        headers: [
          'Feature',
          'Paper-Based Exam',
          'CD-IELTS Software Reality',
          'Tactical Implication',
        ],
        rows: [
          [
            'Listening Transfer Time',
            '10 minutes at the end',
            'Only 2 minutes at the end',
            'You must type directly into the input boxes as you listen.',
          ],
          [
            'Reading Layout',
            'Booklet (flipping pages constantly)',
            'Split-Screen (Passage Left, Questions Right)',
            'Zero page-flipping; independent scrolling on both panes.',
          ],
          [
            'Writing Word Counter',
            'Manual estimation (counting lines)',
            'Live Dynamic Word Counter beneath editor',
            'Automatic word-count tracking with zero manual counting.',
          ],
          [
            'Editing in Writing',
            'Pencil erasers, arrows, carets',
            'Ctrl + C, Ctrl + V, Ctrl + X, Backspace',
            'Fluid sentence restructuring and clean proofreading.',
          ],
          [
            'Navigation',
            'Flipping physical pages',
            'Bottom Question Palette (1–40)',
            'Instant status visibility for Answered, Unanswered, and Review flags.',
          ],
        ],
      },
      ergonomicsSteps: [
        {
          title: '1. Calibrate Equipment Instantly (0:00–1:00)',
          detail:
            'Adjust your chair so wrists stay parallel to the desk. Set the volume during the sound check before the recording starts, and tell the invigilator immediately if you cannot hear clearly.',
        },
        {
          title: '2. Master the Two-Handed Stance',
          detail:
            'Keep your left hand on the keyboard (thumb near Tab, index near Ctrl) and your right hand on the mouse throughout Listening and Reading.',
        },
        {
          title: '3. Use the "Review" Marker Systematically',
          detail:
            'If a question takes more than 15 seconds of hesitation, enter your best educated guess, tick Review on the bottom bar, and move on.',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'Three mechanical traps cause first-time Bangladeshi CD-IELTS test takers to lose marks even when their English is strong:',
      traps: [
        {
          title: 'The "Bengali Transfer-Time" Trap',
          badge: 'Critical Risk',
          problem:
            'In SSC/HSC exams, students scribble rough answers on question sheets and copy them neatly at the end. In CD-IELTS Listening, there is NO 10-minute transfer window — only 2 minutes.',
          takeaway:
            'Type answers directly into the screen boxes while listening. Only use the paper scratchpad for quick two-letter notes.',
        },
        {
          title: 'The Split-Screen Scroll Blindspot',
          badge: 'Navigation Trap',
          problem:
            'On split-screen Reading, questions 6–13 are often further down the right pane. Candidates sometimes advance to the next passage without scrolling down the right pane.',
          takeaway:
            'Always check the bottom 1–40 Question Palette to confirm every number in the current passage is highlighted as answered.',
        },
        {
          title: 'The Accidental Tab Jump',
          badge: 'Input Focus Trap',
          problem:
            'Pressing Tab carelessly can move your cursor into the next question box, causing you to type Question 4\'s answer into Question 5.',
          takeaway:
            'Verify the active blue highlight ring around the question number before typing.',
        },
      ],
      strategySteps: [
        {
          step: 'Step 1',
          title: 'Double-Click Target Word in Passage',
          description:
            'In Reading Fill-in-the-Blank questions, double-click the exact word in the left passage pane to highlight it cleanly.',
        },
        {
          step: 'Step 2',
          title: 'Press Ctrl + C to Copy',
          description:
            'Copy the exact character sequence from the passage rather than re-typing long academic words from memory.',
        },
        {
          step: 'Step 3',
          title: 'Click Input Box & Press Ctrl + V',
          description:
            'Paste directly into the answer box on the right pane to eliminate 100% of transcription spelling errors.',
        },
      ],
    },
    interactiveLab: {
      type: 'cd1-copy-paste',
      title: 'Interactive CD-IELTS Copy-Paste & Typing WPM Lab',
      instructions:
        'Practice copying exact academic terms from the left passage into the right-hand blanks, then measure your physical QWERTY Net WPM and full accuracy (35+ Net WPM at 95–100% accuracy, scored with Monkeytype / Keybr rules).',
    },
    banglaPitfall: {
      alertTitle: 'Typing Speed & QWERTY Muscle Memory Deficit',
      rootProblem:
        'Most Bangladeshi students type fast on smartphone phonetic keyboards (Ridmik/Avro) but type at only 15–20 WPM on physical PC keyboards using a 2-finger hunt-and-peck style.',
      consequence:
        'Writing Task 2 needs at least 250 words, and a well-developed answer is often around 270–300. At 18 WPM, typing 300 words takes about 17 minutes of pure key-pressing, leaving little time for planning or proofreading.',
      fixSummary:
        'Build a minimum benchmark of 35 WPM at 95% accuracy on a physical desktop keyboard before exam day.',
      comparisons: [
        {
          wrongOrTrap: 'Practicing essays on a smartphone touch screen',
          whyOrContext: 'Auto-correct and predictive text mask your real spelling errors',
          band9Fix: 'Practice exclusively on a PC with spell-check disabled',
        },
        {
          wrongOrTrap: 'Re-typing long Reading words like "photosynthesis" manually',
          whyOrContext: 'High risk of dropping a letter under time pressure',
          band9Fix: 'Double-click word in passage -> Ctrl + C -> Ctrl + V into answer box',
        },
        {
          wrongOrTrap: 'Writing full Listening answers on desk paper first',
          whyOrContext: 'Only 2 minutes remain when the audio stops',
          band9Fix: 'Type directly into the input fields while the recording plays',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'cd1-q1',
          question:
            'In the CD-IELTS Listening test, how much time do you receive after the audio recording stops to check your answers?',
          options: ['10 minutes', '5 minutes', '2 minutes', '30 seconds'],
          correctIndex: 2,
          explanation:
            'Paper-based IELTS gives 10 minutes to transfer answers, but CD-IELTS gives exactly 2 minutes because you type answers directly into the screen during the audio.',
        },
        {
          id: 'cd1-q2',
          question:
            'What happens if you type an answer into an input box, check the "Review" flag, and the 60-minute timer expires before you uncheck it?',
          options: [
            'The answer is discarded and receives 0 marks',
            'The answer remains submitted and is graded normally',
            'The software blocks auto-submission until you uncheck it',
            'Half marks are deducted',
          ],
          correctIndex: 1,
          explanation:
            'The Review checkbox is purely a visual bookmark for your own navigation. Whatever text is inside the input field at 00:00 is automatically graded.',
        },
        {
          id: 'cd1-q3',
          question:
            'What is the recommended minimum physical keyboard typing speed (WPM) for Bangladeshi candidates to comfortably write and proofread Task 2?',
          options: ['15 WPM', '20 WPM', '35 WPM', '80 WPM'],
          correctIndex: 2,
          explanation:
            'At 35+ WPM, typing a 290-word Task 2 essay takes around 8 minutes, leaving over 30 minutes for planning, lexical refinement, and grammar checking.',
        },
      ],
    },
  },
  {
    id: 'l-3',
    code: 'L-3',
    moduleId: 'module-2',
    moduleTitle: 'Module 2: IELTS Listening',
    title: 'Spelling, Numbers, Dates & Bangladeshi Acoustic Blindspots',
    subtitle:
      'Conquer the -teen vs -ty stress trap, final consonant clusters, speaker mind-changers, and the Top 10 misspelled academic words.',
    xpReward: 50,
    estimatedMinutes: 14,
    snapshot: {
      moduleName: 'Listening (All Parts, especially Part 1 & Part 4)',
      targetAudienceOrImpact:
        'Directly determines 8–12 raw marks out of 40 across form and note completion.',
      coreObjective:
        'Decode real-time connected speech, spot self-correction distractors, and achieve 100% spelling accuracy.',
      mechanicsSummary:
        'In CD-IELTS Listening Part 1, use the Tab key to jump cleanly between form fields. All-lowercase or ALL-CAPS answers are both accepted without penalty, but a single misspelled letter scores 0.',
      ergonomicsSteps: [
        {
          title: '1. Predict Slot Grammar During the 30s Silence',
          detail:
            'Before the audio starts, check whether each blank needs a Date, Currency, Phone Number, Singular Noun, or Plural Noun.',
        },
        {
          title: '2. Spot Static Unit Symbols Outside the Box',
          detail:
            'If the prompt prints "£" or "$" before the input box, type only the number (e.g., 80) to avoid duplicate unit issues.',
        },
        {
          title: '3. Keep Distractor Radar Active',
          detail:
            'In Part 1, the first date, time, or price spoken is frequently corrected a second later by the speaker ("Oh, wait, apologies...").',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'Bangladeshi learners face three systematic acoustic hurdles when listening to native British, Australian, and North American speakers:',
      traps: [
        {
          title: 'Acoustic Blindspot A: The -Teen vs. -Ty Trap',
          badge: 'Stress & Pitch',
          problem:
            '15 (fif-TEEN) has high pitch and long vowel stress on the second syllable, whereas 50 (FIF-ty) has falling pitch and strong stress on the first syllable.',
          takeaway:
            'Listen for syllable length and stress placement rather than just the final "n" sound, which is often nasalized in fast speech.',
        },
        {
          title: 'Acoustic Blindspot B: Final Consonant Clusters',
          badge: 'Plural -s Drop',
          problem:
            'English words like "months" and "facts" end in tight consonant clusters absent in Bangla phonology, causing students to miss the plural "s".',
          takeaway:
            'Always cross-check grammar: if there is no "a/an" before a blank that needs a countable noun, check whether the answer should be plural and listen for the final "s".',
        },
        {
          title: 'Distractor Trap: The Mind-Changer Pattern',
          badge: 'Self-Correction',
          problem:
            'Speakers state an initial booking code or date ("Tuesday the 14th"), pause, and correct themselves ("Oh wait, the hall is closed — Thursday the 16th").',
          takeaway:
            'Never stop listening after typing the first number; wait until the speaker moves to the next topic.',
        },
      ],
      strategySteps: [
        {
          step: 'Step 1',
          title: 'Identify Prompt Slot Grammar',
          description:
            'Scan the blank during the 30-second prep pause: does it expect a proper code, date, or base price?',
        },
        {
          step: 'Step 2',
          title: 'Lock onto Acoustic Anchor Words',
          description:
            'Listen for synonyms of the words immediately preceding the blank (e.g., "quoted fare" -> "seats open at").',
        },
        {
          step: 'Step 3',
          title: 'Filter Out the Distractor & Key In',
          description:
            'Overwrite the initial distractor immediately if you hear "actually", "no, hold on", or "however".',
        },
      ],
    },
    interactiveLab: {
      type: 'l3-audio-sync',
      title: 'Audio-Sync Distractor Reveal & Lethal Spelling Drill',
      instructions:
        'Click any segment in the synchronized Skyward Air transcript to inspect the distractor vs. true answer, then test your spelling on the Top 10 Lethal IELTS words.',
    },
    banglaPitfall: {
      alertTitle: 'The "Double Consonant" Spelling Deficit',
      rootProblem:
        'English academic vocabulary is full of double consonants and silent letters inherited from Latin and French (accommodation, government) that are not clearly heard in speech, so spelling them from the audio alone is unreliable.',
      consequence:
        'Writing "Acommodation" or "Goverment" in a Listening blank results in 0 marks — there is zero partial credit for spelling.',
      fixSummary:
        'Memorize the visual double-letter patterns of the 10 most frequently tested IELTS Listening words.',
      comparisons: [
        {
          wrongOrTrap: 'Accomodation / Acommodation',
          whyOrContext: 'Missing double C or double M',
          band9Fix: 'Accommodation (2 Cs + 2 Ms)',
        },
        {
          wrongOrTrap: 'Enviroment / Goverment',
          whyOrContext: 'Dropping the silent "n" before "-ment"',
          band9Fix: 'Environment / Government',
        },
        {
          wrongOrTrap: 'Necesary / Neccessary',
          whyOrContext: 'Confusing C and S counts',
          band9Fix: 'Necessary (1 C, 2 Ss — One Collar, Two Socks)',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'l3-q1',
          question:
            'Transcript: "We can schedule the delivery for Tuesday... actually, let\'s lock in Thursday afternoon, as our warehouse is closed Tuesday." What is the correct Delivery Day?',
          options: ['Tuesday', 'Thursday', 'Wednesday', 'Friday'],
          correctIndex: 1,
          explanation:
            'Tuesday is the classic mind-changer distractor; the speaker corrects it to Thursday.',
        },
        {
          id: 'l3-q2',
          question:
            'Transcript: "My phone number is zero-double-seven, double-three, nine-eight, six-one." Which digit sequence is correct?',
          options: ['0739861', '077339861', '0077339861', '07739861'],
          correctIndex: 1,
          explanation:
            'In British English dictation, "double-seven" means 77 and "double-three" means 33, yielding 077339861.',
        },
        {
          id: 'l3-q3',
          question: 'Which of the following spellings is 100% accurate for IELTS Listening?',
          options: ['Accomodation', 'Acommodation', 'Accommodation', 'Acomodation'],
          correctIndex: 2,
          explanation:
            'Accommodation requires both a double C and a double M.',
        },
      ],
    },
  },
  {
    id: 'r-5',
    code: 'R-5',
    moduleId: 'module-3',
    moduleTitle: 'Module 3: IELTS Reading',
    title: 'True / False / Not Given (T/F/NG) Mastery',
    subtitle:
      'Replace HSC speculative inference habits with the 4-Stage Contradiction Acid Test to solve T/F/NG questions in under 75 seconds.',
    xpReward: 50,
    estimatedMinutes: 15,
    snapshot: {
      moduleName: 'Academic Reading (Passages 1, 2, and 3)',
      targetAudienceOrImpact:
        'One of the most common IELTS Reading question types, and one many students find the hardest.',
      coreObjective:
        'Distinguish explicit contradiction (FALSE) from absent information (NOT GIVEN) without using outside knowledge.',
      mechanicsSummary:
        'On CD-IELTS, T/F/NG questions use radio buttons so you never lose marks for writing "T" vs "TRUE". Use right-click Highlight on the passage pane to isolate the exact target sentence before choosing your radio button.',
      ergonomicsSteps: [
        {
          title: '1. Scan for Unbreakable Anchors',
          detail:
            'Spot proper nouns, dates, and technical terms (e.g., "Boeing 747", "1970", "turbo-propeller") that cannot be paraphrased.',
        },
        {
          title: '2. Exploit Strict Sequential Order',
          detail:
            'T/F/NG questions follow the order of the passage. If you found Q1 in Paragraph 1 and Q3 in Paragraph 3, look for Q2 between them. If nothing there matches, it may well be NOT GIVEN.',
        },
        {
          title: '3. Apply the Contradiction Acid Test',
          detail:
            'Ask: "Can I point to a sentence in the passage that proves this statement is factually opposite?" If yes -> FALSE. If the text simply doesn\'t mention that detail -> NOT GIVEN.',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'You are tested strictly on what the passage states — never on real-world general knowledge or speculative leaps:',
      traps: [
        {
          title: '1. The Qualifier Shift Trap',
          badge: 'FALSE Trigger',
          problem:
            'The passage uses a moderate qualifier ("often", "some", "primarily"), while the question swaps in an absolute qualifier ("always", "all", "exclusively").',
          takeaway:
            'An absolute claim that contradicts a partial/moderate statement in the text is FALSE.',
        },
        {
          title: '2. The "Common Knowledge" Trap',
          badge: 'NOT GIVEN Trigger',
          problem:
            'A statement sounds scientifically true (e.g., "Deforestation raises local tropical temperatures"), so students mark TRUE without checking if the passage actually states it.',
          takeaway:
            'Even if a fact is 100% true in science, if the passage does not state it, the answer is NOT GIVEN.',
        },
        {
          title: '3. The Logical Leap Trap',
          badge: 'NOT GIVEN Trigger',
          problem:
            'Passage: "Boeing 747 economies of scale reduced airfares." Question: "The Boeing 747 was cheaper to manufacture than earlier planes."',
          takeaway:
            'Lower ticket prices per passenger do not prove the factory cost of building the aircraft was lower -> NOT GIVEN.',
        },
      ],
      strategySteps: [
        {
          step: 'TRUE',
          title: '100% Semantic Match via Paraphrase',
          description:
            'The passage explicitly confirms the claim using synonymous phrasing (e.g., "exclusive luxury of the wealthy" = "unaffordable for average-income families").',
        },
        {
          step: 'FALSE',
          title: 'Direct Factual Contradiction',
          description:
            'The passage states the exact opposite (e.g., "permitted non-stop continental travel" vs "unable to cross continents without landing").',
        },
        {
          step: 'NOT GIVEN',
          title: 'Impossible to Verify from the Text',
          description:
            'The target concept or comparison is neither confirmed nor contradicted anywhere in the passage.',
        },
      ],
    },
    interactiveLab: {
      type: 'r5-tfng-split',
      title: '1:1 CD-IELTS Split-Screen T/F/NG Lab with Evidence Reveal',
      instructions:
        'Read the commercial aviation passage on the left, answer Questions 1–3 on the right, and toggle "Reveal Evidence Links" to highlight the exact proof sentences in the text.',
    },
    banglaPitfall: {
      alertTitle: 'The "HSC Comprehension Inference" Habit',
      rootProblem:
        'In SSC/HSC English 1st Paper, comprehension questions reward students for making broad socio-economic or moral assumptions beyond the literal text.',
      consequence:
        'In IELTS Reading, assuming "Karim lives in a rural village in Kurigram with scarce jobs" means "Karim lives below the poverty line" turns a NOT GIVEN answer into an incorrect TRUE.',
      fixSummary:
        'Treat every Reading passage like a legal contract: if a specific fact is not written on the page, it is NOT GIVEN.',
      comparisons: [
        {
          wrongOrTrap: 'Text: "Scarce jobs in Kurigram" -> Claim: "Karim is below the poverty line"',
          whyOrContext: 'Speculative socio-economic assumption',
          band9Fix: 'NOT GIVEN (Karim\'s personal income is never stated)',
        },
        {
          wrongOrTrap: 'Text: "Airfares fell in 1970" -> Claim: "Planes cost less to build"',
          whyOrContext: 'Confusing ticket prices with factory manufacturing cost',
          band9Fix: 'NOT GIVEN (Production cost is unmentioned)',
        },
        {
          wrongOrTrap: 'Text: "Exclusively carnivorous diet" -> Claim: "Eats plants in winter"',
          whyOrContext: '"Exclusively carnivorous" makes eating plants impossible',
          band9Fix: 'FALSE (Direct contradiction)',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'r5-q1',
          question:
            'Passage: "The Asiatic wild dog, or dhole, maintains an exclusively carnivorous diet, pack-hunting medium-sized ungulates primarily during early morning hours to avoid peak daytime temperatures." Statement: The dhole consumes plant matter during periods of food scarcity.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 1,
          explanation:
            'FALSE — The passage states its diet is "exclusively carnivorous" (meat only), which directly contradicts eating plant matter.',
        },
        {
          id: 'r5-q2',
          question:
            'Using the same dhole passage above — Statement: Dholes hunt in groups rather than targeting prey as solitary individuals.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 0,
          explanation:
            'TRUE — "pack-hunting" directly paraphrases hunting in groups.',
        },
        {
          id: 'r5-q3',
          question:
            'Using the same dhole passage above — Statement: Morning hunting by dholes leads to higher hunting success rates compared to night hunting.',
          options: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 2,
          explanation:
            'NOT GIVEN — The passage says they hunt in the morning to avoid daytime heat, but never compares hunting success rates against night hunting.',
        },
      ],
    },
  },
  {
    id: 'w-t1-1',
    code: 'W-T1-1',
    moduleId: 'module-4',
    moduleTitle: 'Module 4: IELTS Academic Writing',
    title: 'Academic Task 1 — The 4-Paragraph Blueprint & Data Prepositions',
    subtitle:
      'Avoid the Band 5.0 "No Overview" cap and master high-precision data prepositions (by, to, at, of, between/and).',
    xpReward: 50,
    estimatedMinutes: 14,
    snapshot: {
      moduleName: 'Academic Writing Task 1 (150+ words | 20 minutes | 33% weight)',
      targetAudienceOrImpact:
        'Essential for candidates who lose marks by writing mechanical year-by-year "data dumps".',
      coreObjective:
        'Structure a 175-word report in 4 clean paragraphs with a number-free macro Overview and accurate trend grammar.',
      mechanicsSummary:
        'In CD-IELTS Task 1, the chart stays visible on the left pane while you type on the right. Write your Overview immediately after the 1-sentence Introduction so your report has one even if time gets tight: without a clear overview, Task Achievement cannot go above Band 5.',
      ergonomicsSteps: [
        {
          title: 'Paragraph 1: Introduction (~30 words)',
          detail:
            'Paraphrase the chart title in 1 sentence using synonyms and time-period restructuring.',
        },
        {
          title: 'Paragraph 2: The Overview (~40 words — CRITICAL)',
          detail:
            'Summarize 2–3 macro trends (highest/lowest, biggest growth/decline) with ZERO specific numbers or percentages.',
        },
        {
          title: 'Paragraphs 3 & 4: Grouped Data Comparisons (~105 words)',
          detail:
            'Group categories logically (e.g., rising trends in Body 1, falling/stable trends in Body 2) supported by exact figures.',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'Task 1 is an analytical summary test, not a descriptive list. Watch out for these two score-lowering habits:',
      traps: [
        {
          title: 'The Missing Overview Penalty (Task Achievement Capped at Band 5)',
          badge: 'Task Achievement',
          problem:
            'Candidates jump straight from the introduction into listing numbers from 1980 to 2020 without giving an overview of the main trends.',
          takeaway:
            'Without a clear overview, Task Achievement cannot go above Band 5, however good the grammar is. The overview can be its own paragraph or come straight after the introduction.',
        },
        {
          title: 'The Mechanical "Data Dump"',
          badge: 'Coherence Penalty',
          problem:
            'Writing "In 1980 it was 220, then in 1990 it was 180, then in 2000 it was 160..." without comparing categories.',
          takeaway:
            'Always link figures using comparative structures ("compared to", "overtook", "whereas", "in stark contrast").',
        },
      ],
      strategySteps: [
        {
          step: 'Preposition 1',
          title: 'Increased BY vs. Increased TO',
          description:
            'Use "by" for the margin of change ("rose by 20%") and "to" for the final destination level ("rose to 85%").',
        },
        {
          step: 'Preposition 2',
          title: 'Peaked AT / Stood AT',
          description:
            'Use "at" for static points on a graph ("stood at 220 grams", "peaked at 250 grams").',
        },
        {
          step: 'Preposition 3',
          title: 'Fluctuated BETWEEN X AND Y',
          description:
            'Pair "between" with "and" (never "between 50 to 60"). Pair "from" with "to".',
        },
      ],
    },
    interactiveLab: {
      type: 'wt1-report-lab',
      title: 'Task 1 Model Report Deconstructor',
      instructions:
        'Study the line graph, then inspect each paragraph of the model report on beef, chicken and fish consumption to see how it gives an overview and reports the data accurately.',
    },
    banglaPitfall: {
      alertTitle: 'Task 1 Preposition & Collocation Interference',
      rootProblem:
        'Bengali uses broad suffixes like "-এ", "-র", or "দিয়ে" for margins and points, causing direct translation errors in English data reporting.',
      consequence:
        'Repeated preposition errors ("increased with 20%", "peaked on 500") are counted as grammar errors and, if frequent, keep Grammatical Range and Accuracy at around Band 5 or 6.',
      fixSummary:
        'Audit every number in your Task 1 draft to verify the preposition immediately before it.',
      comparisons: [
        {
          wrongOrTrap: 'Sales increased with 20%.',
          whyOrContext: 'Literal translation of "২০% দিয়ে বৃদ্ধি পেয়েছে"',
          band9Fix: 'Sales increased by 20%.',
        },
        {
          wrongOrTrap: 'The figure peaked on 250 grams.',
          whyOrContext: 'Misusing "on" for a numerical point',
          band9Fix: 'The figure peaked at 250 grams.',
        },
        {
          wrongOrTrap: 'According to the graph, we can see that...',
          whyOrContext: '"We can see that" is conversational filler. "According to the graph" on its own is fine.',
          band9Fix: 'According to the graph, ... / The graph shows that...',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'wt1-q1',
          question:
            'Choose the correct prepositions: "Beef consumption dropped dramatically ___ 100 grams in 2020, representing an overall decline ___ 120 grams."',
          options: ['by / with', 'to / of', 'at / by', 'in / from'],
          correctIndex: 1,
          explanation:
            'Dropped "to" 100 grams (final resting point) and a decline "of" 120 grams (noun phrase + of + margin).',
        },
        {
          id: 'wt1-q2',
          question:
            'What is the maximum Task Achievement band score if your Task 1 report has no clear Overview?',
          options: ['Band 7.0', 'Band 6.5', 'Band 5.0', 'Band 8.0'],
          correctIndex: 2,
          explanation:
            'Official IELTS Task 1 descriptors cap Task Achievement at Band 5.0 if there is no clear overview.',
        },
        {
          id: 'wt1-q3',
          question:
            'Which sentence is grammatically accurate for an IELTS Task 1 report?',
          options: [
            'Fish intake fluctuated narrowly between 50 to 60 grams.',
            'Fish intake fluctuated narrowly between 50 and 60 grams.',
            'Fish intake fluctuated narrowly from 50 and 60 grams.',
            'Fish intake remained steady on 50 grams.',
          ],
          correctIndex: 1,
          explanation:
            '"Between" must be paired with "and" ("between 50 and 60 grams").',
        },
      ],
    },
  },
  {
    id: 'w-t2-1',
    code: 'W-T2-1',
    moduleId: 'module-4',
    moduleTitle: 'Module 4: IELTS Academic Writing',
    title: 'Task 2 — Opinion Essays, The PEEL Engine & Banned Clichés',
    subtitle:
      'Overcome the indecisive "both sides" Band 6.0 trap, structure body paragraphs with PEEL, and eliminate memorized coaching clichés.',
    xpReward: 50,
    estimatedMinutes: 15,
    snapshot: {
      moduleName: 'Writing Task 2 (250+ words | 40 minutes | 67% weight)',
      targetAudienceOrImpact:
        'Task 2 carries double the weight of Task 1 and is the decisive module for University admission cutoffs (minimum 6.5).',
      coreObjective:
        'Maintain a crystal-clear position from introduction to conclusion using the 4-part PEEL paragraph architecture.',
      mechanicsSummary:
        'In CD-IELTS Task 2, separate paragraphs by pressing Enter twice to leave a clean blank line. Never indent first lines. If you spot a weak argument during your final review, click directly inside the paragraph to insert a concrete example.',
      ergonomicsSteps: [
        {
          title: 'P — Point (Topic Sentence, ~1 sentence)',
          detail:
            'State the single central reason for the paragraph clearly in the first sentence.',
        },
        {
          title: 'E — Explanation (~2 sentences)',
          detail:
            'Unpack the cause-and-effect chain: WHY and HOW does this policy or trend lead to that outcome?',
        },
        {
          title: 'E — Example (~1–2 sentences) & L — Link (~1 sentence)',
          detail:
            'Anchor the logic in a concrete real-world scenario, then link the outcome back to the essay prompt.',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'Why do thousands of Bangladeshi students with good grammar remain stuck at Band 6.0 in Writing?',
      traps: [
        {
          title: 'The Unclear or Changing Position',
          badge: 'Task Response',
          problem:
            'Writing "I completely agree" in the intro, arguing against your own view in Body 2, and concluding "Every coin has two sides."',
          takeaway:
            'Band 7 Task Response needs a clear position throughout. You may partly agree, but say so from the start and keep to it.',
        },
        {
          title: 'Memorized Coaching Templates',
          badge: 'Lexical Penalty',
          problem:
            'Opening essays with "Since the dawn of human civilization, this topic has sparked a heated debate..."',
          takeaway:
            'Examiners immediately discount memorized boilerplate and grade only your original topic-specific language.',
        },
      ],
      strategySteps: [
        {
          step: 'Intro (45w)',
          title: 'Paraphrase Prompt + Direct Thesis Statement',
          description:
            'Paraphrase the debate in 1 sentence, then state your exact stance and two core reasons in sentence 2.',
        },
        {
          step: 'Body 1 & 2 (200w)',
          title: 'Two Fully Developed PEEL Paragraphs',
          description:
            'Dedicate each body paragraph to one distinct reason, supported by causal explanation and a specific example.',
        },
        {
          step: 'Conclusion (45w)',
          title: 'Synthesize Stance Without New Arguments',
          description:
            'Begin with "In conclusion," restate your position using fresh phrasing, and close with a final summarizing thought.',
        },
      ],
    },
    interactiveLab: {
      type: 'wt2-examiner-vision',
      title: '"Examiner Vision" Model Paragraph Deconstructor & Live Cliché Scanner',
      instructions:
        'Toggle the Cohesion, Lexical Resource and Grammar filters on the model introduction and body paragraph, click highlighted phrases to read the notes, and test your own sentences in the Live Banned Cliché Scanner.',
    },
    banglaPitfall: {
      alertTitle: 'Banned Coaching Clichés & Pseudo-Academic Filler',
      rootProblem:
        'Local guidebooks encourage memorizing dramatic idioms ("every coin has two sides", "in a nutshell", "a plethora of") that clash with formal academic English.',
      consequence:
        'Examiners recognize these prefabricated templates immediately, capping Lexical Resource and Coherence.',
      fixSummary:
        'Replace theatrical clichés with natural, precise academic collocations.',
      comparisons: [
        {
          wrongOrTrap: '"Since the dawn of human civilization..."',
          whyOrContext: 'Melodramatic template opener',
          band9Fix: '"In recent decades..." / "It is often suggested that..."',
        },
        {
          wrongOrTrap: '"Every coin has two sides."',
          whyOrContext: 'Conversational cliché',
          band9Fix: '"This policy presents both merits and drawbacks."',
        },
        {
          wrongOrTrap: '"In a nutshell..."',
          whyOrContext: 'Informal spoken idiom in a formal conclusion',
          band9Fix: '"In conclusion, I firmly support..."',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'wt2-q1',
          question:
            'Identify the role of this sentence in the PEEL framework: "For instance, adolescent learners who participate in municipal recycling drives often develop a lifelong commitment to sustainable habits."',
          options: [
            'Point (Topic Sentence)',
            'Explanation',
            'Example / Evidence',
            'Thesis Statement',
          ],
          correctIndex: 2,
          explanation:
            'It provides a concrete, empirical real-world scenario ("For instance...") to ground the preceding explanation.',
        },
        {
          id: 'wt2-q2',
          question:
            'Which conclusion opener is appropriate for an Academic Writing Task 2 essay?',
          options: [
            'In a nutshell,',
            'Last but not least,',
            'In conclusion,',
            'As every coin has two sides,',
          ],
          correctIndex: 2,
          explanation:
            '"In conclusion," is clear and appropriate in a formal essay. The others are informal or clichéd.',
        },
        {
          id: 'wt2-q3',
          question:
            'How should you visually separate paragraphs in the CD-IELTS Writing computer editor?',
          options: [
            'Press Spacebar 5 times on the first line',
            'Press Enter twice to leave a clean blank line between paragraphs',
            'Use bullet points for every sentence',
            'Write the entire essay as a single block of text',
          ],
          correctIndex: 1,
          explanation:
            'Pressing Enter twice creates an unmistakable blank line between paragraphs on screen.',
        },
      ],
    },
  },
  {
    id: 'w-t2-2',
    code: 'W-T2-2',
    moduleId: 'module-4',
    moduleTitle: 'Module 4: IELTS Academic Writing',
    title: 'Task 2 — Reading the Question: Five Essay Types',
    subtitle:
      'Recognise opinion, discussion, problem–solution, advantages–disadvantages and two-part questions, and plan an answer that covers every part of the task.',
    xpReward: 50,
    estimatedMinutes: 14,
    snapshot: {
      moduleName: 'Writing Task 2 (250+ words | about 40 minutes | counts double Task 1)',
      targetAudienceOrImpact:
        'Task Response is a quarter of your Task 2 score. An essay that answers only part of the question cannot score well on it, however good the English is.',
      coreObjective:
        'Identify the question type in the first minute and plan paragraphs that answer every part of the question.',
      mechanicsSummary:
        'Before planning, find three things in the question: the topic, the specific focus, and every instruction (discuss, causes, solutions, outweigh, why, positive or negative). Each instruction needs its own part of your answer.',
      comparisonTable: {
        headers: ['Question type', 'Typical wording', 'Your essay must include', 'A safe paragraph plan'],
        rows: [
          ['Opinion', 'To what extent do you agree or disagree?', 'A clear position, kept all the way through', 'Two reasons for your view, or one paragraph each way if you partly agree'],
          ['Discussion', 'Discuss both these views and give your own opinion.', 'Both views and your own opinion', 'View 1; view 2; your opinion in the introduction and conclusion'],
          ['Problem–solution', 'What problems/causes …? What can be done …?', 'Both parts of the question', 'Problems or causes; solutions that match them'],
          ['Advantages–disadvantages', 'Do the advantages outweigh the disadvantages?', 'Both sides and a judgement about which is greater', 'Advantages; disadvantages; judgement stated from the introduction'],
          ['Two-part question', 'Why is this happening? Is it positive or negative?', 'An answer to each question', 'One body paragraph for each question'],
        ],
      },
      ergonomicsSteps: [
        {
          title: '1. Underline every instruction (1 minute)',
          detail:
            'Copy the question into your plan and underline each instruction word. Two questions means two things to answer.',
        },
        {
          title: '2. Match paragraphs to instructions (3 minutes)',
          detail:
            'Give each instruction at least one body paragraph, and write one sentence of plan for each before you start.',
        },
        {
          title: '3. Check the plan against the question',
          detail:
            'Before writing, ask: if I write only this, have I answered every part? In an "outweigh" question, have I said which side is greater?',
        },
      ],
    },
    conceptsAndTraps: {
      intro: 'Most Task Response problems come from answering the question you expected instead of the one on the screen.',
      traps: [
        {
          title: 'Listing Both Sides Without a Judgement',
          badge: 'Advantages–disadvantages',
          problem:
            '"Do the advantages outweigh the disadvantages?" answered with a list of advantages and a list of disadvantages, and no decision.',
          takeaway:
            '"Outweigh" asks you to decide which is greater. Say so in the introduction and conclusion, and let the body paragraphs support it.',
        },
        {
          title: 'Forgetting Your Own Opinion',
          badge: 'Discussion',
          problem: '"Discuss both these views and give your own opinion" answered with two views but no opinion.',
          takeaway: 'This question has three parts. Your opinion must be clear, usually in the introduction and again in the conclusion.',
        },
        {
          title: 'Answering Only One Question',
          badge: 'Two-part and problem–solution',
          problem:
            'A long, strong paragraph on causes, then two sentences of solutions, or none.',
          takeaway:
            'Each part of the question needs proper development. A balanced plan (one body paragraph per question) is the safest approach.',
        },
      ],
      strategySteps: [
        {
          step: 'Read',
          title: 'Find the topic and the focus',
          description:
            'The topic may be "housing"; the focus is narrower, e.g. "why young people cannot afford to live in cities". Write about the focus, not the general topic.',
        },
        {
          step: 'Plan',
          title: 'One body paragraph per instruction',
          description:
            'Use the table above to choose a plan. Make sure the solutions you suggest actually match the problems you described.',
        },
        {
          step: 'Write',
          title: 'Signal each part clearly',
          description:
            'Topic sentences such as "The main cause of this problem is …" and "One way to tackle this is …" show the examiner you have covered every part.',
        },
      ],
    },
    interactiveLab: {
      type: 'wt2-question-types',
      title: 'Question Type Sorter & Paragraph Planner',
      instructions:
        'Read each Task 2 question, choose its type, then compare your idea with the plan that answers every part of the question.',
    },
    banglaPitfall: {
      alertTitle: 'One Memorised Template for Every Question',
      rootProblem:
        'Many coaching courses teach a single essay template, often "advantages and disadvantages", and students use it whatever the question asks.',
      consequence:
        'The essay may be fluent but only partly answers the question, which limits Task Response.',
      fixSummary: 'Let the instructions in the question decide your paragraphs, not a template.',
      comparisons: [
        {
          wrongOrTrap: '"There are many advantages and disadvantages of this." (for a "Why is this happening?" question)',
          whyOrContext: 'Answers a different question',
          band9Fix: '"There are two main reasons for this trend."',
        },
        {
          wrongOrTrap: '"Both sides have their own merits." (as the final sentence of an "outweigh" essay)',
          whyOrContext: 'No judgement is given',
          band9Fix: '"Overall, the benefits of living alone clearly outweigh the drawbacks."',
        },
        {
          wrongOrTrap: 'Writing your opinion only in the last sentence of a discussion essay',
          whyOrContext: 'The position is unclear until the very end',
          band9Fix: 'State your view in the introduction and return to it in the conclusion.',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'wt22-q1',
          question: 'The question asks: "Do the advantages of this outweigh the disadvantages?" What must your essay include?',
          options: [
            'Only the advantages',
            'Advantages, disadvantages and a clear judgement about which is greater',
            'Advantages and disadvantages, with no personal view',
            'Solutions to the disadvantages',
          ],
          correctIndex: 1,
          explanation: '"Outweigh" asks you to weigh the two sides and decide. Without a judgement, part of the question is not answered.',
        },
        {
          id: 'wt22-q2',
          question: 'Which question type requires you to present two views and also give your own opinion?',
          options: ['Problem–solution', 'Two-part question', 'Discussion', 'Opinion (agree or disagree)'],
          correctIndex: 2,
          explanation: '"Discuss both these views and give your own opinion" has three parts: view 1, view 2 and your opinion.',
        },
        {
          id: 'wt22-q3',
          question: 'The question asks: "Why is this happening? Is it a positive or negative development?" What is the safest plan?',
          options: [
            'Write only about why it is happening, in detail',
            'Answer each question in its own body paragraph',
            'Discuss advantages and disadvantages without giving a view',
            'Describe solutions to the problem',
          ],
          correctIndex: 1,
          explanation: 'Two direct questions need two answers. One body paragraph for each keeps both parts fully developed.',
        },
      ],
    },
  },
  {
    id: 's-1',
    code: 'S-1',
    moduleId: 'module-5',
    moduleTitle: 'Module 5: IELTS Speaking',
    title: 'Part 1 Fluency — The AREA Strategy & F, V, Z Sounds',
    subtitle:
      'Break out of flat syllable-timed rhythm, structure 4-sentence Part 1 answers with AREA, and pronounce F, V, and Z cleanly.',
    xpReward: 50,
    estimatedMinutes: 12,
    snapshot: {
      moduleName: 'Speaking Part 1 (4–5 minutes | In-Centre Video Call or Face-to-Face)',
      targetAudienceOrImpact:
        'Sets the examiner\'s immediate impression of your Fluency, Lexical Resource, and Pronunciation.',
      coreObjective:
        'Deliver natural 3–4 sentence responses using AREA while pronouncing F, V, and Z sounds cleanly.',
      mechanicsSummary:
        'Some test centres run the Speaking test by video call, with the examiner in another location and you wearing a headset. If yours does, speak at a natural conversational volume and look toward the camera.',
      ergonomicsSteps: [
        {
          title: '[A] Answer — Direct & Natural Opening',
          detail:
            'Avoid robotic "Yes, I do." Open with natural spoken framing ("To be perfectly honest, I\'m more of a night owl...").',
        },
        {
          title: '[R] Reason & [E] Example',
          detail:
            'Explain why ("because of Dhaka\'s morning traffic...") and give a quick personal example ("if I leave after 7 AM, my commute doubles").',
        },
        {
          title: '[A] Alternative / Wrap-Up',
          detail:
            'Close cleanly with a contrast ("On the weekends, though, I happily sleep in until ten").',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'Two opposite extremes hold candidates back in Speaking Part 1:',
      traps: [
        {
          title: 'The Monosyllabic "Yes/No" Stop',
          badge: 'Band 5.0 Fluency',
          problem:
            'Examiner: "Do you enjoy cooking?" Candidate: "Yes, I like cooking very much. It is my hobby." (Silence).',
          takeaway:
            'Short 1-sentence answers starve the examiner of speech samples, making it impossible to award Band 7+.',
        },
        {
          title: 'The Memorized Essay Monologue',
          badge: 'Immediate Interruption',
          problem:
            'Reciting a formal Task 2 speech in Part 1 ("Since the earliest dawns of human existence, food has played a vital role...").',
          takeaway:
            'Part 1 is a personal interview; use conversational idiomatic English, not memorized essay templates.',
        },
      ],
      strategySteps: [
        {
          step: 'F Sound',
          title: 'Teeth-on-Lip Air Sound (Fan, Coffee, Prefer)',
          description:
            'Rest your upper front teeth gently on your lower lip and blow air continuously — do NOT press both lips together like Bangla "ফ" ("P").',
        },
        {
          step: 'V Sound',
          title: 'Teeth-on-Lip Voiced Sound (Very, Travel, Environment)',
          description:
            'Keep upper teeth on your lower lip and vibrate your vocal cords — do NOT close both lips like Bangla "ভ" ("BH").',
        },
        {
          step: 'Z Sound',
          title: 'Soft Buzzing Sound (Zero, Reason, Result)',
          description:
            'Buzz the tip of your tongue behind your upper teeth — do NOT substitute a hard Bangla "জ" ("J") sound.',
        },
      ],
    },
    interactiveLab: {
      type: 's1-phonetic-mirror',
      title: 'Bangla Trap Sound Mirror & AREA Response Builder',
      instructions:
        'Listen to side-by-side pronunciation contrasts, record your own voice to practice F, V, and Z drills, and build a 4-part AREA response.',
    },
    banglaPitfall: {
      alertTitle: 'Syllable-Timed Rhythm & F, V, Z Substitutions',
      rootProblem:
        'Bengali is syllable-timed (every syllable gets equal duration), whereas English is stress-timed (content words are stretched while small words like "to", "of", "for" soften to a quick "uh" sound).',
      consequence:
        'Replacing F with "P" ("Pripar" for "Prefer") and V with "BH" ("Bhery" for "Very") combined with flat syllable timing can hold Pronunciation at around Band 5 or 6.',
      fixSummary:
        'Anchor your top teeth on your bottom lip for every F and V word, and stress key content words.',
      comparisons: [
        {
          wrongOrTrap: '"I bhery much pripar kopee in the morning"',
          whyOrContext: 'Both lips closing ("bh" / "p") instead of teeth-on-lip V and F',
          band9Fix: '"I very much prefer coffee in the morning" (top teeth on lower lip)',
        },
        {
          wrongOrTrap: '"The rejult of the reajon is jero"',
          whyOrContext: 'Replacing buzzing Z with hard Bangla "জ" ("J")',
          band9Fix: '"The result of the reason is zero" (clean buzzing Z)',
        },
        {
          wrongOrTrap: '1-sentence reply: "Yes, I listen to rock music."',
          whyOrContext: 'No Reason, Example, or Alternative provided',
          band9Fix: '4-sentence AREA response with a concrete personal example',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 's1-q1',
          question:
            'How are the English F sound (as in "fan") and V sound (as in "very") physically produced?',
          options: [
            'By pressing both lips tightly together and releasing a puff of air',
            'By resting the upper front teeth gently on the lower lip while airflow passes through',
            'By curling the tongue backward against the roof of the mouth',
            'By tapping the tongue against the back of the lower teeth',
          ],
          correctIndex: 1,
          explanation:
            'F and V are teeth-on-lip sounds: upper front teeth gently touch the lower lip instead of pressing both lips together.',
        },
        {
          id: 's1-q2',
          question: 'What does the "AREA" framework stand for in IELTS Speaking Part 1?',
          options: [
            'Argument, Rhetoric, Evidence, Analysis',
            'Answer, Reason, Example, Alternative',
            'Ask, Repeat, Explain, Agree',
            'Abstract, Review, Elaborate, Assert',
          ],
          correctIndex: 1,
          explanation:
            'AREA stands for Answer, Reason, Example, Alternative — giving you 3 to 4 natural sentences on any Part 1 question.',
        },
        {
          id: 's1-q3',
          question:
            'Why does English sound different in rhythm from Bengali?',
          options: [
            'English is stress-timed (content words stressed, function words reduced to schwa), whereas Bengali is syllable-timed',
            'English speakers pronounce every syllable for the exact same duration',
            'English has no stressed syllables',
            'English requires speaking as fast as possible without pausing',
          ],
          correctIndex: 0,
          explanation:
            'English is stress-timed, meaning key content words receive stress while small grammar words ("to", "of") reduce to quick schwa sounds.',
        },
      ],
    },
  },
  {
    id: 'bg-1',
    code: 'BG-1',
    moduleId: 'module-6',
    moduleTitle: 'Module 6: The Bangladesh Linguistic Bridge',
    title: 'Eradicating the Zero-Article & Preposition Blindspots',
    subtitle:
      'Fix the #1 grammatical accuracy leak for Bangladeshi candidates: missing "a/an/the" articles and locative "-এ / -তে" preposition confusion.',
    xpReward: 50,
    estimatedMinutes: 14,
    snapshot: {
      moduleName: 'Bangla-to-English Grammar Bridge (Writing & Speaking GRA)',
      targetAudienceOrImpact:
        'Directly raises Grammatical Range & Accuracy (GRA) by eliminating systematic L1 transfer errors in every paragraph.',
      coreObjective:
        'Apply the Countable/Specificity Article Flowchart and the In/On/At Preposition Pyramid automatically while writing.',
      mechanicsSummary:
        'Bengali uses suffixes (-টি, -টা) and a single versatile locative marker (-এ / -তে) for in, on, and at. In English, leaving a singular countable noun bare ("Citizen uses private vehicle") is an immediate grammatical error.',
      ergonomicsSteps: [
        {
          title: 'Rule 1: Never Leave a Singular Countable Noun Bare',
          detail:
            'Every singular countable noun ("citizen", "vehicle", "method", "challenge") MUST have a determiner (a, an, the, this, my) in front of it.',
        },
        {
          title: 'Rule 2: Use Zero Article for Plural/Uncountable Generalizations',
          detail:
            'When speaking about a category in general, use plural or uncountable nouns with NO "the" ("Pollution is a major challenge in developing cities", "Students should wear uniforms").',
        },
        {
          title: 'Rule 3: Apply the IN -> ON -> AT Spatial/Temporal Pyramid',
          detail:
            'IN = broad (decades, years, months, countries, cities); ON = surfaces/days/dates; AT = exact pinpoints (clock times, specific junctions, numerical peaks).',
        },
      ],
    },
    conceptsAndTraps: {
      intro:
        'Master these high-frequency Bangla-to-English structural rules:',
      traps: [
        {
          title: 'Trap 1: Overusing "The" with General Plural/Uncountable Nouns',
          badge: 'Article Error',
          problem:
            'Writing "The pollution is a major challenge" or "The technology has changed human communication."',
          takeaway:
            'Drop "The" when referring to uncountable or plural nouns in a universal, general sense.',
        },
        {
          title: 'Trap 2: Dropping "A/An" Before Singular Countable Nouns',
          badge: 'Bare Noun Error',
          problem:
            'Translating "গবেষক নতুন পদ্ধতি আবিষ্কার করেছেন" literally as "Researcher discovered new method."',
          takeaway:
            'Write "The researcher discovered a new method." Singular countable nouns cannot stand alone.',
        },
        {
          title: 'Trap 3: Locative "-এ / -তে" Preposition Blending',
          badge: 'In / On / At',
          problem:
            'In Bangla, টেবিলে (on the table), ঘরে (in the room), and স্টেশনে (at the station) all use "-এ", leading to "in Monday" or "at Dhaka".',
          takeaway:
            'Use IN for cities/countries/years (in Dhaka, in 2026), ON for days/dates/surfaces (on Monday), and AT for exact points/times (at 5:00 PM).',
        },
      ],
      strategySteps: [
        {
          step: 'IN (Broad)',
          title: 'Years, Months, Decades, Countries & Cities',
          description:
            'in 2020, in September, in the 21st century, in Bangladesh, in Chittagong, in comparison with.',
        },
        {
          step: 'ON (Surface/Day)',
          title: 'Days, Specific Dates, Streets & Surfaces',
          description:
            'on Tuesday, on 21st July, on Mirpur Road, on the graph, have an impact on, spend money on.',
        },
        {
          step: 'AT (Pinpoint)',
          title: 'Exact Clock Times, Junctions & Numerical Levels',
          description:
            'at 7:30 AM, at midnight, at the bus stop, peaked at 80%, remained steady at, at an alarming rate.',
        },
      ],
    },
    interactiveLab: {
      type: 'bg1-article-fixer',
      title: 'Interactive Article Diagnostic & Preposition Pyramid Lab',
      instructions:
        'Fix the 6 article and preposition errors in the Dhaka traffic paragraph below and test your speed on the Bangla-to-English Preposition Pyramid.',
    },
    banglaPitfall: {
      alertTitle: 'Direct Bangla Verb-Preposition Translation Traps',
      rootProblem:
        'Translating Bengali postpositions ("নিয়ে আলোচনা করা", "তাকে বলেছিলাম") word-for-word into English.',
      consequence:
        'Produces fossilized errors like "discuss about", "told to him", and "comprise of" that immediately stand out to examiners.',
      fixSummary:
        'Use transitive English verbs directly without redundant prepositions.',
      comparisons: [
        {
          wrongOrTrap: '"We will discuss about this issue."',
          whyOrContext: 'Bangla: "এই সমস্যা নিয়ে আলোচনা করব"',
          band9Fix: '"We will discuss this issue." (No "about")',
        },
        {
          wrongOrTrap: '"I told to him."',
          whyOrContext: 'Bangla: "আমি তাকে বলেছিলাম"',
          band9Fix: '"I told him." OR "I said to him."',
        },
        {
          wrongOrTrap: '"The pollution is major challenge in the developing cities."',
          whyOrContext: 'Redundant "The" + missing "a" before singular noun',
          band9Fix: '"Pollution is a major challenge in developing cities."',
        },
      ],
    },
    masteryGate: {
      passingScorePercent: 80,
      questions: [
        {
          id: 'bg1-q1',
          question:
            'Choose the grammatically accurate correction for: "The pollution is major challenge in the developing cities."',
          options: [
            'The pollution is a major challenge in the developing cities.',
            'Pollution is a major challenge in developing cities.',
            'A pollution is major challenge in developing cities.',
            'Pollution is the major challenge in the developing city.',
          ],
          correctIndex: 1,
          explanation:
            '"Pollution" (uncountable general) and "developing cities" (plural general) take zero article, while "challenge" (singular countable) requires "a".',
        },
        {
          id: 'bg1-q2',
          question:
            'Which sentence uses prepositions accurately?',
          options: [
            'The seminar will be held in Tuesday on 5:00 PM at Dhaka.',
            'The seminar will be held on Tuesday at 5:00 PM in Dhaka.',
            'The seminar will be held at Tuesday in 5:00 PM on Dhaka.',
            'We will discuss about the seminar on Tuesday.',
          ],
          correctIndex: 1,
          explanation:
            'Days take ON (on Tuesday), exact times take AT (at 5:00 PM), and cities take IN (in Dhaka).',
        },
        {
          id: 'bg1-q3',
          question:
            'Which geographic country name requires the definite article "the" in Academic Writing?',
          options: [
            'the Bangladesh',
            'the Germany',
            'the United Kingdom',
            'the Australia',
          ],
          correctIndex: 2,
          explanation:
            'Countries with political union nouns or plural names (the United Kingdom, the United States, the Netherlands, the UAE) require "the".',
        },
      ],
    },
  },
];

export function getAcademyLessonWithNext(lessonId: string): {
  lesson: AcademyLesson | null;
  nextLesson: { id: string; code: string; title: string } | null;
} {
  const index = ACADEMY_LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) {
    return { lesson: null, nextLesson: null };
  }
  const next = ACADEMY_LESSONS[index + 1];
  return {
    lesson: ACADEMY_LESSONS[index],
    nextLesson: next ? { id: next.id, code: next.code, title: next.title } : null,
  };
}
