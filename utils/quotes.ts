import { DailyQuote } from '@/types';

export const MOTIVATIONAL_QUOTES: DailyQuote[] = [
  {
    id: 'q1',
    text: 'A calm space builds a clear mind. Protect your mornings and your focus will compound.',
    author: 'PG Finder Daily',
    category: 'Home',
  },
  {
    id: 'q2',
    text: 'Success is the sum of small efforts repeated day in and day out.',
    author: 'Robert Collier',
    category: 'Focus',
  },
  {
    id: 'q3',
    text: 'Your environment shapes your habits. Choose rooms, routines, and people that lift you.',
    author: 'PG Finder Daily',
    category: 'Growth',
  },
  {
    id: 'q4',
    text: 'Start where you are. Use what you have. Do what you can.',
    author: 'Arthur Ashe',
    category: 'Resilience',
  },
  {
    id: 'q5',
    text: 'Every big chapter starts in a modest room with an audacious plan.',
    author: 'PG Finder Daily',
    category: 'Growth',
  },
  {
    id: 'q6',
    text: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
    category: 'Focus',
  },
  {
    id: 'q7',
    text: 'Good neighbours and quiet nights are underrated investments in your career.',
    author: 'PG Finder Daily',
    category: 'Community',
  },
  {
    id: 'q8',
    text: 'Do not wait for everything to be perfect before you begin building your future.',
    author: 'PG Finder Daily',
    category: 'Resilience',
  },
  {
    id: 'q9',
    text: 'Consistency beats intensity when building a life in a new city.',
    author: 'PG Finder Daily',
    category: 'Growth',
  },
  {
    id: 'q10',
    text: 'The secret of getting ahead is getting started.',
    author: 'Mark Twain',
    category: 'Focus',
  },
  {
    id: 'q11',
    text: 'Make your living space a launchpad, not just a place to sleep.',
    author: 'PG Finder Daily',
    category: 'Home',
  },
  {
    id: 'q12',
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
    category: 'Growth',
  },
  {
    id: 'q13',
    text: 'A peaceful commute and a reliable desk save hours of energy every single week.',
    author: 'PG Finder Daily',
    category: 'Focus',
  },
  {
    id: 'q14',
    text: 'Believe you can and you are halfway there.',
    author: 'Theodore Roosevelt',
    category: 'Resilience',
  },
  {
    id: 'q15',
    text: 'Living independently teaches resourcefulness faster than any classroom.',
    author: 'PG Finder Daily',
    category: 'Growth',
  },
  {
    id: 'q16',
    text: 'Great things never come from comfort zones, though a clean room certainly helps.',
    author: 'PG Finder Daily',
    category: 'Home',
  },
  {
    id: 'q17',
    text: 'Focus on progress, not perfection. One solid hour today moves the needle.',
    author: 'PG Finder Daily',
    category: 'Focus',
  },
  {
    id: 'q18',
    text: 'Home is wherever you feel safe to rest, learn, and start again tomorrow.',
    author: 'PG Finder Daily',
    category: 'Home',
  },
];

export function getDailyQuote(date: Date = new Date()): DailyQuote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const index = Math.abs(dayOfYear) % MOTIVATIONAL_QUOTES.length;
  return MOTIVATIONAL_QUOTES[index];
}

export function getNextQuote(currentId: string): DailyQuote {
  const currentIndex = MOTIVATIONAL_QUOTES.findIndex((q) => q.id === currentId);
  const nextIndex = (currentIndex + 1) % MOTIVATIONAL_QUOTES.length;
  return MOTIVATIONAL_QUOTES[nextIndex];
}
