export interface LethalSpellingItem {
  correct: string;
  misspellings: string[];
  tip: string;
}

export const TOP_10_LETHAL_SPELLINGS: LethalSpellingItem[] = [
  {
    correct: 'Accommodation',
    misspellings: ['Acommodation', 'Accomodation'],
    tip: 'Double C and Double M (2 Cs, 2 Ms).',
  },
  {
    correct: 'Environment',
    misspellings: ['Enviroment'],
    tip: 'Don\'t drop the silent "n" before "m" (iron in environment).',
  },
  {
    correct: 'Government',
    misspellings: ['Goverment'],
    tip: 'Keep the "n" in "govern" + "ment".',
  },
  {
    correct: 'Millennium',
    misspellings: ['Millenium', 'Milenium'],
    tip: 'Double L and Double N (1,000 years).',
  },
  {
    correct: 'Occurrence',
    misspellings: ['Occurence', 'Ocurrence'],
    tip: 'Double C, Double R, ends in -ence.',
  },
  {
    correct: 'Necessary',
    misspellings: ['Necesary', 'Neccessary'],
    tip: 'One Collar (1 C) and Two Socks (2 Ss).',
  },
  {
    correct: 'Restaurant',
    misspellings: ['Resturant', 'Restaurent'],
    tip: 'au in the middle, ant at the end (rest-au-rant).',
  },
  {
    correct: 'Colleague',
    misspellings: ['Collegue', 'Coleague'],
    tip: 'Double L, ea before gue.',
  },
  {
    correct: 'Privilege',
    misspellings: ['Priviledge', 'Privelege'],
    tip: 'No "d" before the "g" (priv-i-lege).',
  },
  {
    correct: 'Maintenance',
    misspellings: ['Maintainance'],
    tip: 'Changes from "maintain" to "main-ten-ance".',
  },
];
