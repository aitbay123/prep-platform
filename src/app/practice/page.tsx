import Link from 'next/link';
import { PlayCircle, Target, Globe } from 'lucide-react';

export default function PracticeHub() {
    return (
        <div className="flex flex-col min-h-screen pt-16">
            <div className="container mx-auto px-4 py-16 max-w-4xl">
                <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">Practice Modules</h1>

                <div className="space-y-6">
                    {/* SAT Practice Block */}
                    <div className="bg-card p-6 md:p-8 rounded-2xl border border-border flex flex-col md:flex-row items-center justify-between gap-6 hover:border-primary/50 transition-colors">
                        <div className="flex items-center space-x-6 w-full">
                            <div className="bg-primary/10 p-4 rounded-xl hidden md:block">
                                <Target className="w-8 h-8 text-primary" />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold mb-2">SAT Modules</h2>
                                <p className="text-muted-foreground text-sm">Targeted practice for Reading & Writing and Math sections.</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3 w-full md:w-auto">
                            <Link href="/practice/sat/reading" className="flex-1 md:flex-none inline-flex items-center justify-center px-4 py-2 bg-secondary rounded-lg font-medium hover:bg-secondary/80 text-sm">
                                Reading
                            </Link>
                            <Link href="/practice/sat/math" className="flex-1 md:flex-none inline-flex items-center justify-center px-4 py-2 bg-secondary rounded-lg font-medium hover:bg-secondary/80 text-sm">
                                Math
                            </Link>
                        </div>
                    </div>

                    {/* IELTS Practice Block */}
                    <div className="bg-card p-6 md:p-8 rounded-2xl border border-border flex flex-col md:flex-row items-center justify-between gap-6 hover:border-blue-500/50 transition-colors">
                        <div className="flex items-center space-x-6 w-full">
                            <div className="bg-blue-500/10 p-4 rounded-xl hidden md:block">
                                <Globe className="w-8 h-8 text-blue-500" />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold mb-2">IELTS Modules</h2>
                                <p className="text-muted-foreground text-sm">Comprehensive practice for Reading, Writing, Listening, and Speaking.</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3 w-full md:w-auto">
                            <Link href="/practice/ielts/reading" className="inline-flex items-center justify-center px-4 py-2 bg-secondary rounded-lg font-medium hover:bg-secondary/80 text-sm">
                                Reading
                            </Link>
                            <Link href="/practice/ielts/writing" className="inline-flex items-center justify-center px-4 py-2 bg-secondary rounded-lg font-medium hover:bg-secondary/80 text-sm">
                                Writing
                            </Link>
                            <Link href="/practice/ielts/listening" className="inline-flex items-center justify-center px-4 py-2 bg-secondary rounded-lg font-medium hover:bg-secondary/80 text-sm">
                                Listening
                            </Link>
                            <Link href="/practice/ielts/speaking" className="inline-flex items-center justify-center px-4 py-2 bg-secondary rounded-lg font-medium hover:bg-secondary/80 text-sm">
                                Speaking
                            </Link>
                        </div>
                    </div>

                    {/* Full Test Block */}
                    <div className="bg-gradient-to-r from-primary/10 to-blue-500/10 p-6 md:p-8 rounded-2xl border border-border flex flex-col items-center justify-center text-center mt-12">
                        <h2 className="text-2xl font-bold mb-4">Ready for the real thing?</h2>
                        <p className="text-muted-foreground mb-6">Take a full-length, timed exam with our simulated test engine.</p>
                        <Link href="/test" className="inline-flex items-center space-x-2 px-6 py-3 bg-foreground text-background rounded-full font-semibold hover:bg-foreground/90 transition-transform hover:scale-105 active:scale-95">
                            <PlayCircle className="w-5 h-5" />
                            <span>Start Full Exam</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
