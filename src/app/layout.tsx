import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { ToastProvider } from '@/components/ui/toast';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('ielts-theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})()`;

export const metadata: Metadata = {
  title: {
    default: 'IELTS Master BD — CD-IELTS Simulator & AI Preparation',
    template: '%s | IELTS Master BD',
  },
  description:
    'Official CD-IELTS exam engine simulation, load-shedding resilience, Cambridge answer key grader, and instant Gemini AI band evaluation for Bangladeshi students.',
  applicationName: 'IELTS Master BD',
  verification: {
    google: 'A6Iu1YNOKqnbdi_as0c2_k_iR12PKd1ORVG5cPLQ1IM',
  },
  openGraph: {
    title: 'IELTS Master BD — CD-IELTS Simulator & AI Preparation',
    description:
      'Authentic British Council & IDP CD-IELTS simulator paired with Bangla L1 blindspot diagnostics and instant AI evaluation.',
    type: 'website',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
