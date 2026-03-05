"use client";

import { useState } from 'react';
import { Sparkles, RotateCcw, CheckCircle2, ChevronRight, Calculator, Pen } from 'lucide-react';
import Link from 'next/link';

export default function SatMathPractice() {
    const [answer, setAnswer] = useState('');
    const [showScratchpad, setShowScratchpad] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const [question, setQuestion] = useState({
        text: "If 3x - y = 12 and y = 3/2 x, what is the value of x?",
        explanation: "Substitute y = 1.5x into the first equation: 3x - 1.5x = 12. \n1.5x = 12 \nx = 12 / 1.5 \nx = 8.",
        correct: "8"
    });

    const handleGenerate = async () => {
        setIsGenerating(true);
        setAnswer('');
        setIsCorrect(null);

        try {
            const response = await fetch('/api/gemini/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    exam: 'SAT',
                    section: 'Math',
                    topic: 'Algebra',
                    difficulty: 'Hard'
                })
            });

            const resData = await response.json();

            if (resData.success && resData.data) {
                const q = resData.data.questions[0];
                setQuestion({
                    text: q.question_text,
                    correct: q.answer,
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

    const handleKeypadPress = (val: string) => {
        if (val === 'DEL') {
            setAnswer(prev => prev.slice(0, -1));
        } else if (val === 'CLEAR') {
            setAnswer('');
        } else {
            if (answer.length < 5) setAnswer(prev => prev + val);
        }
    };

    const checkAnswer = () => {
        setIsCorrect(answer.trim() === question.correct.trim());
    };

    return (
        <div className="flex flex-col min-h-screen bg-background relative">
            {/* Header */}
            <header className="h-16 border-b border-border bg-card px-4 lg:px-8 flex items-center justify-between z-20">
                <div className="flex items-center">
                    <h1 className="font-bold text-xl flex items-center mr-6"><Calculator className="w-5 h-5 mr-2 text-primary" /> Math - No Calculator</h1>
                    <button onClick={handleGenerate} disabled={isGenerating} className="hidden sm:flex items-center space-x-2 text-sm font-medium text-blue-500 bg-blue-500/10 px-3 py-1.5 rounded-md hover:bg-blue-500/20 disabled:opacity-50 transition-colors border border-blue-500/20">
                        {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        <span>AI Generate Question</span>
                    </button>
                </div>
                <div className="flex space-x-4 items-center">
                    <Link href="/practice" className="hidden sm:flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mr-2">
                        Exit
                    </Link>
                    <button
                        onClick={() => setShowScratchpad(!showScratchpad)}
                        className={`px-4 py-2 rounded-lg font-medium flex items-center transition-colors shadow-sm border ${showScratchpad ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground hover:bg-muted border-border'}`}
                    >
                        <Pen className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Scratchpad</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl relative z-10 flex flex-col md:flex-row gap-8">

                {/* Question Area */}
                <div className="w-full md:w-3/5">
                    <div className="bg-card border border-border rounded-2xl p-8 shadow-sm h-full flex flex-col">
                        <span className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-4 block">Student-Produced Response</span>

                        {isGenerating ? (
                            <div className="space-y-4 animate-pulse flex-1 pt-4">
                                <div className="h-6 bg-muted rounded w-full"></div>
                                <div className="h-6 bg-muted rounded w-5/6"></div>
                                <div className="h-6 bg-muted rounded w-2/3"></div>
                            </div>
                        ) : (
                            <h2 className="text-2xl font-medium leading-relaxed mb-12 flex-1">
                                {question.text}
                            </h2>
                        )}

                        {isCorrect !== null && !isGenerating && (
                            <div className={`p-6 rounded-xl border animate-in slide-in-from-bottom-2 ${isCorrect ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                                <h3 className="font-bold text-lg mb-2 flex items-center">
                                    <CheckCircle2 className="w-5 h-5 mr-2" />
                                    {isCorrect ? 'Correct!' : `Incorrect. The correct answer is ${question.correct}.`}
                                </h3>
                                <p className="text-foreground mt-4 whitespace-pre-wrap leading-relaxed">{question.explanation}</p>
                            </div>
                        )}
                        {/* Mobile Generate Button */}
                        <div className="mt-8 sm:hidden">
                            <button onClick={handleGenerate} disabled={isGenerating} className="w-full flex justify-center items-center space-x-2 text-sm font-medium text-blue-500 bg-blue-500/10 px-4 py-3 rounded-xl hover:bg-blue-500/20 disabled:opacity-50 transition-colors border border-blue-500/20">
                                {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                <span>AI Generate Question</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Input Area (Grid-In) */}
                <div className="w-full md:w-2/5 flex flex-col items-center shrink-0">
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm w-full max-w-sm sticky top-8">
                        <div className="text-center mb-6">
                            <p className="text-sm text-foreground font-semibold mb-3">Enter your answer</p>
                            <div className="w-full h-16 bg-background border-2 border-primary/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 rounded-xl flex items-center justify-center text-3xl font-mono font-bold tracking-widest overflow-hidden shadow-inner transition-all">
                                {answer || <span className="text-muted-foreground/30">_</span>}
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '/'].map((key) => (
                                <button
                                    key={key}
                                    onClick={() => handleKeypadPress(key)}
                                    className="h-14 bg-muted text-foreground font-mono text-xl font-bold rounded-xl border border-transparent hover:border-border hover:bg-muted/80 active:bg-muted-foreground/20 transition-all shadow-sm"
                                >
                                    {key}
                                </button>
                            ))}
                            <button onClick={() => handleKeypadPress('DEL')} className="col-span-1 h-12 bg-red-500/10 text-red-500 font-bold rounded-xl hover:bg-red-500/20 border border-red-500/20 transition-colors flex items-center justify-center">
                                DEL
                            </button>
                            <button onClick={() => handleKeypadPress('CLEAR')} className="col-span-2 h-12 bg-muted text-muted-foreground font-bold rounded-xl border border-transparent hover:border-border hover:bg-muted/80 transition-colors">
                                CLEAR
                            </button>
                        </div>

                        <button
                            onClick={checkAnswer}
                            disabled={!answer || isGenerating}
                            className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center shadow-md shadow-primary/20"
                        >
                            Submit Answer <ChevronRight className="ml-2 w-5 h-5" />
                        </button>
                    </div>
                </div>

            </main>

            {/* Digital Scratchpad Overlay */}
            {showScratchpad && (
                <div className="absolute inset-0 top-16 z-15 pointer-events-none overflow-hidden">
                    <canvas
                        id="scratchpad"
                        className="w-full h-full pointer-events-auto cursor-crosshair bg-background/40 backdrop-blur-sm"
                        onMouseDown={(e) => {
                            const canvas = e.target as HTMLCanvasElement;
                            const ctx = canvas.getContext('2d');
                            if (!ctx) return;

                            // Adjusting for high DPI displays if necessary
                            if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
                                canvas.width = canvas.clientWidth;
                                canvas.height = canvas.clientHeight;
                            }

                            ctx.lineWidth = 4;
                            ctx.lineCap = 'round';
                            ctx.strokeStyle = '#3b82f6'; // primary color roughly

                            const rect = canvas.getBoundingClientRect();
                            ctx.beginPath();
                            ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);

                            const onMouseMove = (moveEvent: MouseEvent) => {
                                ctx.lineTo(moveEvent.clientX - rect.left, moveEvent.clientY - rect.top);
                                ctx.stroke();
                            };
                            const onMouseUp = () => {
                                window.removeEventListener('mousemove', onMouseMove);
                                window.removeEventListener('mouseup', onMouseUp);
                            };

                            window.addEventListener('mousemove', onMouseMove);
                            window.addEventListener('mouseup', onMouseUp);
                        }}
                    />
                    <div className="absolute bottom-6 left-6 pointer-events-auto">
                        <div className="bg-card border border-border px-4 py-2 rounded-lg shadow-lg text-sm font-medium text-foreground flex items-center">
                            <Pen className="w-4 h-4 mr-2 text-primary" /> Scratchpad Active
                        </div>
                    </div>
                    <div className="absolute bottom-6 right-6 pointer-events-auto">
                        <button
                            onClick={() => {
                                const canvas = document.getElementById('scratchpad') as HTMLCanvasElement;
                                if (canvas) {
                                    const ctx = canvas.getContext('2d');
                                    ctx?.clearRect(0, 0, canvas.width, canvas.height);
                                }
                            }}
                            className="bg-card border border-border p-3 rounded-full shadow-lg text-muted-foreground hover:text-red-500 hover:border-red-500/50 hover:bg-red-500/10 transition-colors"
                            title="Clear Canvas"
                        >
                            <RotateCcw className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
