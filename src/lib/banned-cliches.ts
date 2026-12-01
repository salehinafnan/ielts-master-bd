export interface BannedClicheItem {
  phrase: string;
  reason: string;
  replacement: string;
}

export const BANNED_CLICHES_DICTIONARY: BannedClicheItem[] = [
  {
    phrase: 'since the dawn of human civilization',
    reason: 'Melodramatic memorized opening flagged by IELTS examiners.',
    replacement: 'In recent decades / Historically',
  },
  {
    phrase: 'since the dawn of time',
    reason: 'Overused memorized template opener.',
    replacement: 'Throughout modern history / In recent years',
  },
  {
    phrase: 'a plethora of',
    reason: 'Archaic and frequently misused with non-count nouns.',
    replacement: 'a substantial number of / a wide array of',
  },
  {
    phrase: 'every coin has two sides',
    reason: 'Conversational cliché inappropriate for academic register.',
    replacement: 'This issue presents distinct advantages and disadvantages',
  },
  {
    phrase: 'in a nutshell',
    reason: 'Informal idiom unsuitable for Academic Task 2 conclusions.',
    replacement: 'In conclusion / To summarize',
  },
  {
    phrase: 'discuss about',
    reason: 'Bangla L1 transitive verb error ("discuss" takes no preposition).',
    replacement: 'discuss [topic] / examine',
  },
  {
    phrase: 'increased with',
    reason: 'Bangla L1 preposition transfer error ("দিয়ে বৃদ্ধি পেয়েছে").',
    replacement: 'increased by [margin] / rose to [level]',
  },
  {
    phrase: 'peaked on',
    reason: 'Preposition error for numerical peak data.',
    replacement: 'peaked at',
  },
];
