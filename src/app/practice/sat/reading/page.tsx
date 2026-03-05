"use client";

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, CircleAlert, Clock, Info, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function SatReadingPractice() {
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const [passage, setPassage] = useState(`This passage is adapted from Mary Shelley's Frankenstein, originally published in 1818.\n\nIt was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet. It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.`);

    const [question, setQuestion] = useState({
        text: "Which choice best describes the narrator's emotional state in the first paragraph?",
        options: [
            "Calm determination to finish his experiment",
            "Overwhelming physical exhaustion mixed with pride",
            "Intense, almost painful nervous anticipation",
            "Deep regret over his decision to create life"
        ],
        correct: 2,
        explanation: "The narrator explicitly states he acted 'With an anxiety that almost amounted to agony,' pointing directly to intense and painful nervous anticipation. There is no mention of calm, pride, or regret at this exact stage of the narrative."
    });

    const handleGenerate = async () => {
        setIsGenerating(true);
        setSelectedAnswer(null);
        setShowExplanation(false);

        try {
            const response = await fetch('/api/gemini/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    exam: 'SAT',
                    section: 'Reading',
                    topic: 'Science',
                    difficulty: 'Hard'
                })
            });

            const resData = await response.json();

            if (resData.success && resData.data) {
                const data = resData.data;
                setPassage(data.passage.text);
                const q = data.questions[0];
                setQuestion({
                    text: q.question_text,
                    options: q.choices.map((c: any) => c.text),
                    correct: q.choices.findIndex((c: any) => c.id === q.answer),
                    explanation: q.explanation
                });
            } else {
                alert("Generation failed: " + (resData.error || "Unknown Error"));
            }
        } catch (err: any) {
            alert("API Error. Ensure GEMINI_API_KEY is set. " + err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
            {/* Top Testing Header bar */}
            <header className="h-14 bg-muted/30 border-b border-border flex items-center justify-between px-4 lg:px-6 shrink-0 z-10">
                <div className="flex items-center space-x-4">
                    <h1 className="font-bold text-lg">Reading and Writing</h1>
                    <div className="hidden md:flex items-center text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-md">
                        Module 1 <span className="mx-2">•</span> Practice Mode
                    </div>
                </div>

                <div className="flex items-center space-x-6">
                    <button onClick={handleGenerate} disabled={isGenerating} className="flex items-center space-x-2 text-sm font-medium text-blue-500 bg-blue-500/10 px-3 py-1 rounded-md hover:bg-blue-500/20 disabled:opacity-50">
                        {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        <span>AI Generate</span>
                    </button>
                    <div className="flex items-center space-x-2 text-foreground font-mono font-medium text-lg bg-card px-3 py-1 rounded-md border border-border shadow-sm">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>24:12</span>
                    </div>
                    <Link href="/practice" className="hidden sm:flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                        Exit
                    </Link>
                </div>
            </header>

            {/* Main Split Interface */}
            <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">

                {/* Left Side: Passage (Text) */}
                <section className="w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto border-b md:border-b-0 md:border-r border-border bg-card p-6 lg:p-10 custom-scrollbar">
                    <div className="max-w-xl mx-auto">
                        <div className="flex items-start space-x-2 mb-6 bg-muted p-4 rounded-lg text-sm text-foreground">
                            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <p>Read the following text carefully and answer the question.</p>
                        </div>

                        {isGenerating ? (
                            <div className="space-y-4 animate-pulse">
                                <div className="h-4 bg-muted rounded w-3/4"></div>
                                <div className="h-4 bg-muted rounded w-full"></div>
                                <div className="h-4 bg-muted rounded w-5/6"></div>
                                <div className="h-4 bg-muted rounded w-full"></div>
                            </div>
                        ) : (
                            <div className="prose prose-p:text-lg prose-p:leading-loose dark:prose-invert max-w-none font-serif">
                                {passage.split('\n\n').map((p, i) => (
                                    <p key={i} className="mb-6">{p}</p>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Right Side: Question & Answers */}
                <section className="w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto bg-background p-6 lg:p-10 custom-scrollbar relative flex flex-col">
                    <div className="max-w-xl mx-auto w-full flex-1">
                        <div className="flex justify-between items-start mb-6">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-lg border border-primary/20">
                                Q
                            </span>
                            <button className="flex items-center text-sm text-muted-foreground hover:text-foreground">
                                <Bookmark className="w-4 h-4 mr-1" /> Mark for Review
                            </button>
                        </div>

                        {isGenerating ? (
                            <div className="space-y-4 animate-pulse mb-8">
                                <div className="h-6 bg-muted rounded w-full"></div>
                                <div className="h-6 bg-muted rounded w-2/3"></div>
                            </div>
                        ) : (
                            <h2 className="text-xl font-medium mb-8 leading-relaxed">
                                {question.text}
                            </h2>
                        )}

                        <div className="space-y-3">
                            {isGenerating ? (
                                [0, 1, 2, 3].map(i => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse"></div>)
                            ) : question.options.map((option, index) => {
                                const isSelected = selectedAnswer === index;
                                const letter = String.fromCharCode(65 + index); // A, B, C, D

                                return (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            setSelectedAnswer(index);
                                            setShowExplanation(false);
                                        }}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start space-x-4
                                        ${isSelected
                                                ? 'border-primary bg-primary/5 shadow-sm'
                                                : 'border-border bg-card hover:border-primary/50 hover:bg-muted/50'
                                            }`}
                                    >
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 shrink-0 transition-colors
                                        ${isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/30 text-muted-foreground'}`}>
                                            {letter}
                                        </div>
                                        <span className="text-lg leading-relaxed pt-0.5">{option}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Explanation Area */}
                        {selectedAnswer !== null && (
                            <div className="mt-8">
                                {!showExplanation ? (
                                    <button
                                        onClick={() => setShowExplanation(true)}
                                        className="w-full py-3 bg-secondary text-secondary-foreground font-semibold rounded-xl hover:bg-secondary/80 transition-colors"
                                    >
                                        Show AI Explanation
                                    </button>
                                ) : (
                                    <div className={`p-5 rounded-xl border ${selectedAnswer === question.correct ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <CircleAlert className={`w-5 h-5 ${selectedAnswer === question.correct ? 'text-green-500' : 'text-red-500'}`} />
                                            <h4 className={`font-bold ${selectedAnswer === question.correct ? 'text-green-500' : 'text-red-500'}`}>
                                                {selectedAnswer === question.correct ? 'Correct!' : 'Incorrect.'}
                                            </h4>
                                        </div>
                                        <p className="text-foreground leading-relaxed">
                                            {question.explanation}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </section>

            </main>

            {/* Bottom Footer Navigation */}
            <footer className="h-16 border-t border-border bg-card flex items-center justify-between px-4 lg:px-8 shrink-0 z-10">
                <h2 className="font-semibold text-foreground hidden sm:block">PrepAI Platform</h2>
                <div className="flex space-x-4 ml-auto w-full sm:w-auto">
                    <button className="flex-1 sm:flex-none px-6 py-2.5 bg-secondary text-secondary-foreground font-semibold rounded-xl hover:bg-secondary/80 transition-colors flex items-center justify-center">
                        <ArrowLeft className="w-5 h-5 sm:mr-2" />
                        <span className="hidden sm:inline">Previous</span>
                    </button>
                    <button className="flex-1 sm:flex-none px-6 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center shadow-md">
                        <span className="hidden sm:inline">Next</span>
                        <ArrowRight className="w-5 h-5 sm:ml-2" />
                    </button>
                </div>
            </footer>
        </div>
    );
}

