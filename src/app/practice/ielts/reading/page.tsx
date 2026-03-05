"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, ChevronLeft, ChevronRight, PenTool, CheckCircle, XCircle, FileText } from 'lucide-react';
import Link from 'next/link';

// --- Types ---
type TextParagraph = { id: string, content: string };
type Question = {
    question_number: number;
    type: string;
    instruction: string;
    statement?: any; // tfng
    target_paragraph?: string; // matching
    correct_answer: string;
    reference_paragraph: string;
    explanation: string;
    headings_list?: { id: string, text: string }[];
    options?: any[]; // multiple choice
    text?: any;
};
type Passage = {
    passage_number: number;
    title: string;
    subtitle?: string;
    text_paragraphs: TextParagraph[];
    questions: Question[];
};
type TestData = { reading: Passage[] };

export default function IeltsReadingPractice() {
    const [testData, setTestData] = useState<TestData | null>(null);
    const [activePassage, setActivePassage] = useState<number>(1);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
    const [isGenerating, setIsGenerating] = useState(false);
    const [reviewMode, setReviewMode] = useState(false);
    const [highlightMode, setHighlightMode] = useState(false);

    // Tools state
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, show: boolean } | null>(null);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setSelectedAnswers({});
        setReviewMode(false);
        setTestData(null);

        try {
            const response = await fetch('/api/gemini/reading', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: 'Science and Technology'
                })
            });

            const resData = await response.json();

            if (resData.success && resData.data) {
                setTestData(resData.data);
                setActivePassage(1);
            } else {
                alert("Generation failed: " + resData.error);
            }
        } catch (err: any) {
            alert("API Error: " + err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = () => {
        if (confirm("Are you sure you want to finish the test and see results?")) {
            setReviewMode(true);
            setActivePassage(1);
        }
    };

    const handleTextSelection = (e: React.MouseEvent<HTMLDivElement>) => {
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
            setContextMenu({
                x: e.pageX,
                y: e.pageY,
                show: true
            });
        } else {
            setContextMenu(null);
        }
    };

    const applyHighlight = () => {
        const selection = window.getSelection();
        if (!selection?.rangeCount) return;

        const range = selection.getRangeAt(0);
        const span = document.createElement("span");
        span.style.backgroundColor = "yellow";
        span.className = "highlighted-text";
        try {
            range.surroundContents(span);
        } catch (e) {
            console.log("Cross-element highlight not supported seamlessly without complex range splitting.");
        }
        selection.removeAllRanges();
        setContextMenu(null);
    };

    // Derived variables
    const currentPassage = testData?.reading.find(p => p.passage_number === activePassage);
    const allQuestions = testData ? testData.reading.flatMap(p => p.questions) : [];

    // Drag & Drop
    const handleDragStart = (e: React.DragEvent, text: string) => {
        e.dataTransfer.setData("text/plain", text);
    };

    return (
        <div className="flex flex-col h-screen bg-[#f5f5f5] text-[#333333] font-sans overflow-hidden">
            {/* Context Menu */}
            {contextMenu && contextMenu.show && (
                <div
                    className="absolute bg-white border border-gray-300 shadow-lg rounded p-1 z-50 flex space-x-2"
                    style={{ top: contextMenu.y + 10, left: contextMenu.x + 10 }}
                >
                    <button onClick={applyHighlight} className="px-3 py-1 text-sm bg-yellow-100 hover:bg-yellow-200 rounded text-black font-semibold shadow-sm">Highlight</button>
                    <button onClick={() => setContextMenu(null)} className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-700 font-semibold shadow-sm">Cancel</button>
                </div>
            )}

            {/* Top Bar */}
            <header className="h-16 bg-white border-b border-gray-300 flex items-center justify-between px-6 shrink-0 z-10 shadow-sm relative">
                <div className="flex items-center">
                    <h1 className="font-bold text-xl tracking-wide">IELTS Academic Reading</h1>
                    <div className="ml-8 hidden md:block">
                        <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded border border-gray-200">
                            Time remaining: <span className="text-red-600">60:00</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="flex items-center space-x-2 text-sm font-medium text-purple-600 bg-purple-50 px-4 py-2 rounded border border-purple-200 hover:bg-purple-100 disabled:opacity-50 transition-colors"
                    >
                        {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        <span>AI Generate Full Test</span>
                    </button>

                    <button
                        onClick={reviewMode ? () => setReviewMode(false) : handleSubmit}
                        disabled={!testData || isGenerating}
                        className={`flex items-center space-x-2 text-sm font-medium px-4 py-2 rounded transition-colors ${reviewMode ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-green-600 text-white hover:bg-green-700'} disabled:opacity-50`}
                    >
                        {reviewMode ? <span>Exit Review</span> : <span>Submit Test</span>}
                    </button>

                    <Link href="/practice" className="text-sm font-medium text-gray-500 hover:text-black underline ml-2">
                        Exit
                    </Link>
                </div>
            </header>

            {/* Passages Tabs (Part 1, 2, 3) */}
            {testData && (
                <div className="bg-gray-100 border-b border-gray-300 flex justify-center py-2 px-4 shadow-sm space-x-4 shrink-0">
                    {[1, 2, 3].map((num) => (
                        <button
                            key={num}
                            onClick={() => setActivePassage(num)}
                            className={`px-8 py-2 text-sm font-bold rounded-sm border transition-colors ${activePassage === num ? 'bg-white text-blue-700 border-blue-600 shadow-sm' : 'bg-gray-200 text-gray-600 border-gray-300 hover:bg-white'}`}
                        >
                            Part {num}
                        </button>
                    ))}
                </div>
            )}

            {/* Main Split Interface */}
            <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative bg-[#f5f5f5] p-4 gap-4 pb-24">

                {/* Left Side: Passage */}
                <section className="w-full md:w-1/2 h-full bg-white border border-gray-300 rounded shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 bg-gray-100 border-b border-gray-300 flex justify-between items-center text-sm font-bold text-gray-700 shrink-0">
                        <h2>{currentPassage ? `Reading Passage ${currentPassage.passage_number}` : 'Reading Text'}</h2>
                    </div>

                    <div
                        className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10 custom-scrollbar relative"
                        onMouseUp={handleTextSelection}
                    >
                        {!testData && !isGenerating ? (
                            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                                <FileText className="w-16 h-16 text-gray-300" />
                                <h3 className="text-xl font-medium text-gray-500">No test active</h3>
                                <p className="text-gray-400">Click "AI Generate Full Test" up top to begin the simulation.</p>
                            </div>
                        ) : isGenerating ? (
                            <div className="space-y-4 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/3 mb-6 mx-auto"></div>
                                <div className="h-4 bg-gray-200 rounded w-full"></div>
                                <div className="h-4 bg-gray-200 rounded w-full"></div>
                                <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
                                <div className="h-4 bg-gray-200 rounded w-full"></div>
                                <div className="h-4 bg-gray-200 rounded w-4/5"></div>
                            </div>
                        ) : currentPassage ? (
                            <div className="prose prose-p:text-[1.05rem] prose-p:leading-relaxed max-w-none selection:bg-blue-200">
                                <h2 className="text-center font-bold text-2xl mb-2">{currentPassage.title}</h2>
                                {currentPassage.subtitle && <h3 className="text-center font-medium italic text-gray-600 mb-8">{currentPassage.subtitle}</h3>}

                                {currentPassage.text_paragraphs.map((p, i) => (
                                    <div key={p.id} className="mb-6 flex group">
                                        {/* Display Paragraph Letter */}
                                        <div className="font-bold text-lg mr-4 shrink-0 mt-0.5 text-gray-400 group-hover:text-black transition-colors">{p.id}</div>
                                        <p className="flex-1 text-justify text-gray-800 tracking-wide">{p.content}</p>
                                    </div>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </section>

                {/* Right Side: Questions */}
                <section className="w-full md:w-1/2 h-full bg-white border border-gray-300 rounded shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 bg-gray-100 border-b border-gray-300 flex justify-between items-center text-sm font-bold text-gray-700 shrink-0">
                        <h2>Questions</h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar relative">
                        {isGenerating ? (
                            <div className="space-y-8 animate-pulse">
                                <div className="h-10 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="h-6 bg-gray-200 rounded w-full mb-2"></div>
                                <div className="h-6 bg-gray-200 rounded w-full mb-2"></div>
                                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                            </div>
                        ) : currentPassage ? (
                            <div className="space-y-12">
                                {currentPassage.questions.map((q, qIdx) => {
                                    const isCorrect = selectedAnswers[q.question_number]?.toString().toLowerCase() === q.correct_answer?.toString().toLowerCase();
                                    const uniqueDivKey = `q-${q.question_number}-${qIdx}`;

                                    return (
                                        <div key={uniqueDivKey} id={`q-${q.question_number}`} className="border-b border-gray-100 pb-8 last:border-0 hover:bg-blue-50/30 transition-colors rounded p-2">
                                            {/* Question Instruction */}
                                            <div className="bg-gray-100 p-3 rounded mb-5 font-semibold text-[0.9rem] italic border-l-4 border-gray-400 text-gray-700 shadow-sm">
                                                {q.instruction}
                                            </div>

                                            <div className="flex gap-4 mb-4">
                                                <span className="font-bold text-lg bg-gray-900 text-white w-8 h-8 flex items-center justify-center rounded-sm shrink-0">
                                                    {q.question_number}
                                                </span>
                                                <div className="flex-1">
                                                    <p className="text-[1.05rem] leading-relaxed font-medium text-gray-800">
                                                        {typeof (q.statement || q.text) === 'object' && (q.statement || q.text) !== null
                                                            ? (q.statement as any)?.text || (q.text as any)?.text || JSON.stringify(q.statement || q.text)
                                                            : (q.statement || q.text)}
                                                    </p>

                                                    {/* Matching Headings List (if applicable) */}
                                                    {q.type === 'matching_headings' && q.headings_list && (
                                                        <div className="my-4 bg-[#fafafa] p-4 rounded border border-gray-200 shadow-inner">
                                                            <h4 className="font-bold text-sm mb-3">List of Headings (Drag to paragraph)</h4>
                                                            <div className="grid grid-cols-1 gap-2">
                                                                {q.headings_list.map(h => (
                                                                    <div
                                                                        key={h.id}
                                                                        draggable
                                                                        onDragStart={(e) => handleDragStart(e, h.id)}
                                                                        className="bg-white border p-2 rounded text-sm cursor-grab active:cursor-grabbing hover:bg-blue-50 transition-colors shadow-sm"
                                                                    >
                                                                        <span className="font-bold text-blue-700 mr-2">{h.id}</span> {h.text}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Question Inputs */}
                                            <div className="pl-12 space-y-3">
                                                {/* True/False/Not Given or Yes/No/Not Given */}
                                                {(q.type === 'true_false_not_given' || q.type === 'yes_no_not_given') && (
                                                    <div className="flex flex-col space-y-3 mt-4">
                                                        {['TRUE', 'FALSE', 'NOT GIVEN', 'YES', 'NO'].filter(v =>
                                                            q.type === 'true_false_not_given' ? ['TRUE', 'FALSE', 'NOT GIVEN'].includes(v) : ['YES', 'NO', 'NOT GIVEN'].includes(v)
                                                        ).map(opt => (
                                                            <label key={opt} className="flex items-center space-x-3 cursor-pointer group w-fit">
                                                                <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center transition-colors
                                                                    ${selectedAnswers[q.question_number] === opt ? 'border-blue-600 bg-blue-600' : 'border-gray-400 group-hover:border-blue-500'}`}>
                                                                    {selectedAnswers[q.question_number] === opt && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                                                </div>
                                                                <input
                                                                    type="radio"
                                                                    name={`q-${q.question_number}`}
                                                                    className="hidden"
                                                                    disabled={reviewMode}
                                                                    checked={selectedAnswers[q.question_number] === opt}
                                                                    onChange={() => setSelectedAnswers({ ...selectedAnswers, [q.question_number]: opt })}
                                                                />
                                                                <span className="text-gray-700 font-medium group-hover:text-black">{opt}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Multiple Choice */}
                                                {q.type === 'multiple_choice' && q.options && (
                                                    <div className="space-y-3 mt-4">
                                                        {q.options.map((opt: any, idx) => {
                                                            const isObj = typeof opt === 'object' && opt !== null;
                                                            const optLetter = isObj ? (opt.id || String.fromCharCode(65 + idx)) : (opt.length > 2 ? opt.substring(0, 1) : opt);
                                                            const optText = isObj ? (opt.text || JSON.stringify(opt)) : opt;
                                                            return (
                                                                <label key={idx} className="flex items-center space-x-3 cursor-pointer group">
                                                                    <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center transition-colors shrink-0
                                                                        ${selectedAnswers[q.question_number] === optLetter ? 'border-blue-600 bg-blue-600' : 'border-gray-400 group-hover:border-blue-500'}`}>
                                                                        {selectedAnswers[q.question_number] === optLetter && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                                                    </div>
                                                                    <input
                                                                        type="radio"
                                                                        name={`q-${q.question_number}`}
                                                                        className="hidden"
                                                                        disabled={reviewMode}
                                                                        checked={selectedAnswers[q.question_number] === optLetter}
                                                                        onChange={() => setSelectedAnswers({ ...selectedAnswers, [q.question_number]: optLetter })}
                                                                    />
                                                                    <span className="text-gray-700 font-medium group-hover:text-black">
                                                                        {isObj ? <><span className="font-bold mr-2">{optLetter}</span>{optText}</> : optText}
                                                                    </span>
                                                                </label>
                                                            )
                                                        })}
                                                    </div>
                                                )}

                                                {/* Completion Types (Text Input) */}
                                                {(!['true_false_not_given', 'yes_no_not_given', 'multiple_choice', 'matching_headings'].includes(q.type)) && (
                                                    <div className="mt-4 flex items-center space-x-2">
                                                        <span className="text-gray-500 font-bold">Answer:</span>
                                                        <input
                                                            type="text"
                                                            disabled={reviewMode}
                                                            className="w-full md:w-2/3 p-2 bg-blue-50/50 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-gray-400 text-gray-900 font-medium font-serif tracking-wide"
                                                            placeholder="Type here..."
                                                            value={selectedAnswers[q.question_number] || ''}
                                                            onChange={(e) => setSelectedAnswers({ ...selectedAnswers, [q.question_number]: e.target.value })}
                                                        />
                                                    </div>
                                                )}

                                                {/* Matching Headings target indicator */}
                                                {q.type === 'matching_headings' && (
                                                    <div className="flex items-center mt-3 bg-blue-50 p-3 rounded border border-blue-100">
                                                        <span className="font-bold mr-4 text-gray-700">Paragraph {q.target_paragraph}:</span>
                                                        <input
                                                            type="text"
                                                            disabled={reviewMode}
                                                            className="w-24 p-2 text-center text-lg font-bold border-2 border-dashed border-gray-400 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white transition-all shadow-sm"
                                                            placeholder="Drop"
                                                            value={selectedAnswers[q.question_number] || ''}
                                                            onChange={(e) => setSelectedAnswers({ ...selectedAnswers, [q.question_number]: e.target.value })}
                                                            onDragOver={(e) => {
                                                                e.preventDefault();
                                                            }}
                                                            onDrop={(e) => {
                                                                e.preventDefault();
                                                                if (!reviewMode) {
                                                                    const data = e.dataTransfer.getData("text/plain");
                                                                    setSelectedAnswers({ ...selectedAnswers, [q.question_number]: data });
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Post-Test Review Results */}
                                            {reviewMode && (
                                                <div className={`mt-8 p-4 rounded-md border shadow-sm ${isCorrect ? 'bg-green-50/50 border-green-200' : 'bg-red-50/50 border-red-200'}`}>
                                                    <div className="flex items-start">
                                                        {isCorrect ? <CheckCircle className="w-5 h-5 text-green-600 mr-2 mt-0.5 shrink-0" /> : <XCircle className="w-5 h-5 text-red-600 mr-2 mt-0.5 shrink-0" />}
                                                        <div className="flex-1">
                                                            <div className="font-bold mb-2">
                                                                <span className={isCorrect ? 'text-green-700' : 'text-red-700'}>
                                                                    {isCorrect ? 'Correct Answer' : 'Incorrect Answer'}
                                                                </span>
                                                            </div>
                                                            {!isCorrect && (
                                                                <div className="mb-3 text-sm bg-white p-2 rounded border border-red-100">
                                                                    <div className="mb-1"><span className="font-bold text-gray-600">You answered:</span> <span className="text-gray-500 line-through ml-2">{selectedAnswers[q.question_number] || 'Blank'}</span></div>
                                                                    <div><span className="font-bold text-gray-600">Correct answer:</span> <span className="font-bold text-green-600 ml-2">{q.correct_answer}</span></div>
                                                                </div>
                                                            )}
                                                            <div className="mt-3 text-[0.95rem] text-gray-800 bg-white p-4 rounded border border-gray-200 shadow-sm">
                                                                <span className="font-bold block mb-2 text-purple-700">💡 AI Tutor Explanation:</span>
                                                                <p className="leading-relaxed">{q.explanation}</p>

                                                                <div className="mt-4 flex items-center text-xs font-bold text-gray-500 bg-gray-100 p-2 rounded w-fit">
                                                                    Source Ref: Paragraph {q.reference_paragraph}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                        </div>
                                    )
                                })}
                            </div>
                        ) : null}
                    </div>
                </section>
            </main>

            {/* Bottom Navigation Footer */}
            <footer className="absolute bottom-0 w-full bg-white border-t border-gray-300 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] z-20">
                <div className="flex items-center justify-between p-2 lg:px-6 h-16">
                    <button className="flex items-center px-4 py-2 border border-blue-600 text-blue-600 font-bold rounded hover:bg-blue-50 transition-colors outline-none cursor-pointer select-none">
                        <ChevronLeft className="w-5 h-5 mr-1" />
                        Back
                    </button>

                    <div className="flex-1 overflow-x-auto hide-scrollbar mx-4 h-full flex items-center">
                        <div className="flex space-x-1 min-w-max px-2">
                            {Array.from({ length: 40 }, (_, i) => i + 1).map((num) => {
                                const isAnswered = !!selectedAnswers[num];
                                // Find which passage this question belongs to
                                const passageForQ = testData?.reading.find(p => p.questions.some(q => q.question_number === num));
                                const pNum = passageForQ ? passageForQ.passage_number : 1;
                                const isCurrentPage = pNum === activePassage;

                                // If review mode, check correctness
                                let bgClass = `${isAnswered ? 'bg-[#333] text-white border-[#333]' : 'bg-white text-black hover:bg-gray-100'} ${isCurrentPage && !isAnswered ? 'border-b-4 border-b-blue-600 pb-0.5' : 'border-gray-300'}`;

                                if (reviewMode && testData) {
                                    const qObj = allQuestions.find(q => q.question_number === num);
                                    if (qObj) {
                                        const isCorrect = selectedAnswers[num]?.toString().toLowerCase() === qObj.correct_answer?.toString().toLowerCase();
                                        if (isCorrect) bgClass = "bg-green-500 text-white border-green-600";
                                        else bgClass = "bg-red-500 text-white border-red-600";
                                    }
                                }

                                return (
                                    <button
                                        key={num}
                                        onClick={() => {
                                            if (pNum !== activePassage) {
                                                setActivePassage(pNum);
                                            }
                                            // Delay scroll to allow passage change
                                            setTimeout(() => {
                                                document.getElementById(`q-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                            }, 50);
                                        }}
                                        className={`w-9 h-9 text-[0.85rem] font-bold border rounded-sm flex items-center justify-center transition-colors shadow-sm cursor-pointer select-none ${bgClass}`}
                                    >
                                        {num}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <button className="flex items-center px-4 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 transition-colors shadow-sm cursor-pointer select-none">
                        Forward
                        <ChevronRight className="w-5 h-5 ml-1" />
                    </button>
                </div>
            </footer>

            <style jsx global>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none; /* IE and Edge */
                    scrollbar-width: none; /* Firefox */
                }
                .highlighted-text {
                    background-color: #ffd800; /* Vibrant highlighter yellow */
                    padding: 0 4px;
                    border-radius: 2px;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.1);
                }
            `}</style>
        </div>
    );
}
