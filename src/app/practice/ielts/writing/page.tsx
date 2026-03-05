"use client";

import { useState } from 'react';
import { Sparkles, FileText, CheckCircle, Clock } from 'lucide-react';

export default function IeltsWritingPractice() {
    const [content, setContent] = useState('');
    const [isGrading, setIsGrading] = useState(false);
    const [feedback, setFeedback] = useState<any>(null);

    const mockPrompt = `You should spend about 40 minutes on this task.
  
Write about the following topic:

"Some people believe that unpaid community service should be a compulsory part of high school programmes (for example working for a charity, improving the neighbourhood or teaching sports to younger children). To what extent do you agree or disagree?"

Give reasons for your answer and include any relevant examples from your own knowledge or experience.
Write at least 250 words.`;

    const handleSimulateAI = async () => {
        if (content.length < 50) return alert("Please write a bit more before requesting feedback.");
        setIsGrading(true);

        try {
            const response = await fetch('/api/gemini/evaluate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    submission_text: content,
                    prompt_text: mockPrompt,
                    exam: 'IELTS',
                    section: 'WritingTask2'
                })
            });

            const resData = await response.json();

            if (resData.success && resData.data) {
                setFeedback(resData.data);
            } else {
                alert("Evaluation failed: " + (resData.error || "Unknown Error"));
            }
        } catch (err: any) {
            alert("Error contacting Gemini API. Did you add GEMINI_API_KEY? " + err.message);
        } finally {
            setIsGrading(false);
        }
    };

    const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;

    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden relative">
            <header className="h-16 border-b border-border bg-card px-4 lg:px-8 flex items-center justify-between shrink-0">
                <h1 className="font-bold text-xl flex items-center"><FileText className="w-5 h-5 mr-2 text-blue-500" /> IELTS Academic Writing Task 2</h1>
                <div className="flex space-x-6 items-center">
                    <div className="flex items-center space-x-2 text-foreground font-mono font-medium text-lg bg-muted px-3 py-1 rounded-md">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span>40:00</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Prompt Side */}
                <section className="w-full md:w-1/3 h-1/2 md:h-full border-b md:border-b-0 md:border-r border-border bg-muted/20 p-6 overflow-y-auto custom-scrollbar">
                    <div className="bg-card border border-border p-6 rounded-xl shadow-sm mb-6">
                        <h2 className="font-bold mb-4 uppercase text-sm tracking-widest text-muted-foreground border-b border-border pb-2">Task Prompt</h2>
                        <div className="prose prose-sm dark:prose-invert font-serif whitespace-pre-wrap leading-relaxed text-foreground">
                            {mockPrompt}
                        </div>
                    </div>
                </section>

                {/* Editor Side */}
                <section className="w-full md:w-2/3 h-1/2 md:h-full bg-background flex flex-col relative overflow-hidden">
                    <div className="flex-1 p-6 relative">
                        <textarea
                            className="w-full h-full bg-transparent resize-none border-none outline-none font-serif text-lg leading-loose text-foreground placeholder-muted-foreground custom-scrollbar"
                            placeholder="Start writing your essay here..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            disabled={isGrading || feedback !== null}
                        />
                    </div>

                    {/* Footer Bar */}
                    <div className="h-16 border-t border-border bg-card flex items-center justify-between px-6 shrink-0">
                        <div className="text-sm font-medium text-muted-foreground">
                            Word count: <span className={wordCount < 250 ? 'text-red-500' : 'text-green-500'}>{wordCount}</span> / 250 min
                        </div>

                        {!feedback ? (
                            <button
                                onClick={handleSimulateAI}
                                disabled={isGrading}
                                className="px-6 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-all flex items-center justify-center disabled:opacity-50"
                            >
                                {isGrading ? (
                                    <span className="animate-pulse flex items-center">
                                        <Sparkles className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
                                    </span>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4 mr-2" /> Evaluate with Gemini
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                onClick={() => { setFeedback(null); setContent(''); }}
                                className="px-6 py-2.5 bg-muted text-foreground font-semibold rounded-xl hover:bg-muted/80 transition-colors"
                            >
                                Write Another
                            </button>
                        )}
                    </div>
                </section>
            </main>

            {/* AI Feedback Overlay Slide-up */}
            {feedback && (
                <div className="absolute inset-x-0 bottom-0 top-16 md:top-0 md:left-1/3 bg-background/95 backdrop-blur-xl border-l border-t border-border z-30 p-8 overflow-y-auto animate-in slide-in-from-bottom-full duration-500 custom-scrollbar shadow-2xl">
                    <div className="max-w-3xl mx-auto">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-500">
                                AI Evaluation Report
                            </h2>
                            <div className="w-16 h-16 rounded-full border-4 border-blue-500 flex items-center justify-center bg-card shadow-lg shadow-blue-500/20">
                                <span className="text-2xl font-bold text-foreground">{feedback.band.toFixed(1)}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            {[
                                { label: 'Task Response', score: feedback.tr },
                                { label: 'Coherence', score: feedback.cc },
                                { label: 'Lexical', score: feedback.lr },
                                { label: 'Grammar', score: feedback.gra },
                            ].map((crit, i) => (
                                <div key={i} className="bg-card border border-border p-4 rounded-xl text-center">
                                    <div className="text-xl font-bold text-blue-500 mb-1">{crit.score.toFixed(1)}</div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{crit.label}</div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-6">
                            <div className="bg-green-500/5 border border-green-500/20 p-6 rounded-2xl">
                                <h3 className="font-bold text-green-500 mb-3 flex items-center"><CheckCircle className="w-5 h-5 mr-2" /> Strengths</h3>
                                <ul className="space-y-2">
                                    {feedback.strengths.map((s: string, i: number) => <li key={i} className="text-foreground">• {s}</li>)}
                                </ul>
                            </div>

                            <div className="bg-red-500/5 border border-red-500/20 p-6 rounded-2xl">
                                <h3 className="font-bold text-red-500 mb-3 flex items-center"><CheckCircle className="w-5 h-5 mr-2" /> Areas for Improvement</h3>
                                <ul className="space-y-2">
                                    {feedback.weaknesses.map((w: string, i: number) => <li key={i} className="text-foreground">• {w}</li>)}
                                </ul>
                            </div>

                            <div className="bg-blue-500/5 border border-blue-500/20 p-6 rounded-2xl">
                                <h3 className="font-bold text-blue-500 mb-3 flex items-center"><Sparkles className="w-5 h-5 mr-2" /> Gemini's Suggestion</h3>
                                <p className="text-foreground leading-relaxed">
                                    {feedback.suggestion}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => setFeedback(null)}
                            className="mt-8 w-full py-4 bg-foreground text-background font-bold rounded-xl hover:bg-foreground/90 transition-all"
                        >
                            Return to Essay
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
