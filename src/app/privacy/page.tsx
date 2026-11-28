import type { Metadata } from 'next';
import { LegalPageShell, type LegalSection } from '@/components/legal/LegalPageShell';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How IELTS Master BD collects, uses, and protects your account, mock exam responses, and AI evaluation data.',
};

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'salehinafnan@gmail.com';

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: 'Information We Collect',
    paragraphs: [
      'IELTS Master BD collects only the information needed to run your CD-IELTS practice workspace, authenticate your account securely, and track your study progress.',
    ],
    bullets: [
      'Account details: Your full name and email address submitted during registration or shared when you choose Sign in with Google (basic OpenID profile and email address only). We do not collect or store profile photographs.',
      'Study and simulator data: Your target overall band goal, mock test responses, saved browser exam recovery checkpoints, Reading/Listening/Writing/Speaking scores, and weakness breakdowns.',
      'AI evaluation inputs: Essays and spoken practice responses you explicitly submit to receive feedback and estimated band scoring.',
      'Manual upgrade submissions: When you submit a bKash or Nagad upgrade request, we store your sender mobile number, transaction ID (TrxID), selected plan, amount, and verification status.',
    ],
  },
  {
    title: 'How We Use Your Information',
    paragraphs: [
      'Your data is used strictly to operate IELTS Master BD and deliver personalized exam preparation.',
    ],
    bullets: [
      'Authenticate your session via email/password or Google OAuth and protect access to your personal test history.',
      'Deliver Inspera-style CD-IELTS mock scoring, Bangla L1 error diagnostics, Target Band gap tracking, and AI examiner feedback.',
      'Send essential transactional account emails such as sign-up verification links and password reset links.',
      'Review and activate manual bKash or Nagad membership passes without automatic recurring billing.',
    ],
  },
  {
    title: 'Google Sign-In & Third-Party Processors',
    paragraphs: [
      'When you use Continue with Google or Sign up with Google, authentication is routed securely through Supabase Auth using standard Google OAuth scopes (openid, email, and basic profile name). IELTS Master BD does not access your Gmail messages, Google Drive files, contacts, or calendar.',
      'Core infrastructure providers used to operate the platform include Supabase (authentication and PostgreSQL storage), Vercel (web hosting), and Google Gemini APIs (automated evaluation of Writing and Speaking submissions). We never sell or rent user information to advertisers or third-party data brokers.',
    ],
  },
  {
    title: 'Data Control, Retention & Security',
    paragraphs: [
      'Access to student records is isolated with PostgreSQL Row Level Security (RLS), ensuring your profile, exam attempts, and payment requests remain accessible only to you and authorized platform administrators verifying payments.',
      `You can update your display name or change your password anytime from Profile Settings (/profile). If you would like your account or stored attempt data deleted, contact us at ${SUPPORT_EMAIL} from your registered email address.`,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      eyebrow="Legal & Data Protection"
      title="Privacy Policy"
      subtitle="Clear, transparent details on how IELTS Master BD handles student account information, mock test history, and Google Sign-In authentication."
      lastUpdated="November 28, 2026"
      activePage="privacy"
      sections={PRIVACY_SECTIONS}
    />
  );
}
