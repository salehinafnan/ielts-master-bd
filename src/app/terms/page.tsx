import type { Metadata } from 'next';
import { LegalPageShell, type LegalSection } from '@/components/legal/LegalPageShell';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms governing student use of the IELTS Master BD CD-IELTS simulator, AI grading tools, and fixed-duration plans.',
};

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'salehinafnan@gmail.com';

const TERMS_SECTIONS: LegalSection[] = [
  {
    title: 'Educational Preparation & Independence Notice',
    paragraphs: [
      'IELTS Master BD is an independent online preparation platform designed to help students practice computer-delivered IELTS test workflows, Cambridge answer verification, and study planning.',
      'IELTS is a registered trademark of University of Cambridge, British Council, and IDP Education Australia. IELTS Master BD is not affiliated with, sponsored by, or endorsed by these organizations, and estimated AI or mock band scores are practice indicators rather than official Test Report Form guarantees.',
    ],
  },
  {
    title: 'Accounts & Acceptable Use',
    paragraphs: [
      'You are responsible for maintaining the security of your login credentials and for activity under your account.',
    ],
    bullets: [
      'Provide accurate account registration details and refrain from sharing paid access credentials across multiple individuals.',
      'Do not attempt to bypass subscription controls, rate limits, authentication checks, or automated security boundaries.',
      'Do not scrape, redistribute, or commercially resell mock passages, curriculum modules, or AI grading outputs.',
    ],
  },
  {
    title: 'Memberships, Pricing & Manual Payments',
    paragraphs: [
      'Paid plans on IELTS Master BD (7-Day Exam Sprint, 1-Month Pro, 3-Month Master Pack, and 1-Year Complete Access) are fixed-duration access passes paid manually via bKash or Nagad.',
      'There are zero automatic renewals or hidden recurring charges. Plan access activates once an administrator verifies your submitted transaction ID (TrxID) and sender number.',
    ],
  },
  {
    title: 'Service Availability & Contact',
    paragraphs: [
      'We continually update practice mocks and study tools to keep preparation effective and reliable, and reserve the right to modify or pause features or enforce fair-use quotas on AI evaluations when required for platform stability.',
      `For billing questions, manual payment verification help, or account support, email ${SUPPORT_EMAIL}.`,
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      eyebrow="Legal & Platform Terms"
      title="Terms of Service"
      subtitle="The rules and commitments governing access to IELTS Master BD simulators, curriculum sprints, AI grading, and fixed-duration passes."
      lastUpdated="November 28, 2026"
      activePage="terms"
      sections={TERMS_SECTIONS}
    />
  );
}
