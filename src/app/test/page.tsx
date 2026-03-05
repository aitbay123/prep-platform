"use client";

import { useState } from 'react';
import { Clock, PlayCircle, AlertTriangle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function FullTestLaunch() {
    const [isStarted, setIsStarted] = useState(false);
    const [agreed, setAgreed] = useState(false);

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <header className="h-16 border-b border-border bg-card px-4 lg:px-8 flex items-center justify-between">
                <h1 className="font-bold text-xl">Test Engine Simulation</h1>
                <Link href="/practice" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Cancel
                </Link>
            </header>

            <main className="flex-1 flex items-center justify-center p-4">
                <div className="max-w-2xl w-full bg-card border border-border rounded-3xl p-8 md:p-12 shadow-sm text-center">

                    <div className="inline-flex items-center justify-center w-24 h-24 bg-red-500/10 rounded-full mb-8">
                        <ShieldAlert className="w-12 h-12 text-red-500" />
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold mb-4">Official SAT Practice Test 1</h1>

                    <div className="flex flex-wrap items-center justify-center gap-4 text-muted-foreground mb-8">
                        <div className="flex items-center"><Clock className="w-5 h-5 mr-2" /> 2 Hours 14 Minutes</div>
                        <div className="w-1.5 h-1.5 rounded-full bg-border" />
                        <div>Reading, Writing, Math</div>
                        <div className="w-1.5 h-1.5 rounded-full bg-border" />
                        <div>Adaptive Modules</div>
                    </div>

                    <div className="bg-red-500/5 border border-red-500/20 text-left p-6 rounded-2xl mb-8 space-y-4 text-sm text-foreground">
                        <h3 className="font-bold flex items-center text-red-500"><AlertTriangle className="w-4 h-4 mr-2" /> Testing Rules</h3>
                        <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                            <li>Do not refresh the page during the test. Your progress is autosaved every 30 seconds.</li>
                            <li>You may use scratch paper and an approved pencil.</li>
                            <li>Calculators are only permitted in the designated Math modules.</li>
                            <li>The exam is strictly timed. When time expires, your current module will automatically end.</li>
                        </ul>
                    </div>

                    <label className="flex items-center justify-center space-x-3 text-lg font-medium cursor-pointer mb-8 group">
                        <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${agreed ? 'bg-primary border-primary' : 'border-muted-foreground group-hover:border-primary/50'}`}>
                            {agreed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <input type="checkbox" className="hidden" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                        <span>I agree to the testing conditions and rules.</span>
                    </label>

                    <Link href="/practice/sat/reading">
                        <button
                            disabled={!agreed}
                            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center transition-all ${agreed ? 'bg-foreground text-background shadow-xl hover:scale-105 active:scale-95' : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
                                }`}
                        >
                            <PlayCircle className="w-6 h-6 mr-2" /> Begin Full Exam
                        </button>
                    </Link>

                </div>
            </main>
        </div>
    );
}
