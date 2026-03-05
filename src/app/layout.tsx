import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
  title: 'PrepAI | SAT & IELTS Adaptive Platform',
  description: 'AI-powered adaptive learning for SAT and IELTS with personalized feedback.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${outfit.variable} font-sans min-h-screen flex flex-col bg-background text-foreground`}>
        <Navbar />
        <main className="flex-1 flex flex-col w-full relative z-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
