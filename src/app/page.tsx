"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, BrainCircuit, Headphones, PenTool, Sparkles, Target, Trophy } from 'lucide-react';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden px-4">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/30 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2" />

        <div className="container mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-muted/50 backdrop-blur-md px-4 py-2 rounded-full mb-8 border border-border"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Powered by Gemini AI</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8"
          >
            Master the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">SAT & IELTS</span><br />
            with Adaptive AI.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Stop practicing blindly. Our platform uses advanced AI to generate unique questions, grade your essays instantly, and dynamically adapt to your weaknesses.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4"
          >
            <Link href="/register" className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25 flex items-center justify-center">
              Start Practicing Free <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link href="/practice" className="w-full sm:w-auto px-8 py-4 bg-secondary text-secondary-foreground rounded-full font-semibold text-lg hover:bg-secondary/80 transition-all border border-border flex items-center justify-center">
              View Demo Tests
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Not just another quiz app</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">Experience authentic test environments with highly specialized interfaces for every section.</p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {/* Feature 1 */}
            <motion.div variants={itemVariants} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary">
                <BookOpen size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Split-Screen Reading</h3>
              <p className="text-muted-foreground leading-relaxed">Navigate dense SAT passages effortlessly with our authentic split-pane reading environment.</p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div variants={itemVariants} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 text-blue-500">
                <PenTool size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">AI Essay Grading</h3>
              <p className="text-muted-foreground leading-relaxed">Receive instant rubric-based scores and line-by-line feedback for IELTS writing tasks.</p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div variants={itemVariants} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6 text-orange-500">
                <BrainCircuit size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Math Canvas</h3>
              <p className="text-muted-foreground leading-relaxed">Solve SAT Math with a built-in interactive calculator and digital scratchpad.</p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div variants={itemVariants} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-6 text-purple-500">
                <Headphones size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Listening & Speaking</h3>
              <p className="text-muted-foreground leading-relaxed">Practice IELTS Listening with synced audio and Speaking via AI-driven dialogues.</p>
            </motion.div>

            {/* Feature 5 */}
            <motion.div variants={itemVariants} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mb-6 text-green-500">
                <Target size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Infinite Questions</h3>
              <p className="text-muted-foreground leading-relaxed">Never run out of practice material. Gemini generates fresh, moderated questions on any topic.</p>
            </motion.div>

            {/* Feature 6 */}
            <motion.div variants={itemVariants} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
              <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center mb-6 text-yellow-500">
                <Trophy size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Gamified Progress</h3>
              <p className="text-muted-foreground leading-relaxed">Earn badges, keep your daily streak alive, and climb the global leaderboard.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 -z-10" />
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to hit your target score?</h2>
          <p className="text-xl text-muted-foreground mb-10">Join thousands of students who have upgraded their test prep.</p>
          <Link href="/register" className="inline-flex items-center px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
}
