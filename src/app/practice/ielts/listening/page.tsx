"use client";

import { useState, useRef, useEffect } from 'react';
import { Play, Volume2, Sparkles, Map, Headphones, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface Question {
    question_number: number;
    type: string;
    instruction: string;
    text: string;
    options?: string[];
    correct_answer: string | string[];
    explanation: string;
    layout_context?: string;
}

interface TranscriptItem {
    speaker: string;
    text: string;
}

interface ListeningPart {
    part: number;
    context: string;
    transcript: TranscriptItem[];
    questions: Question[];
}

type PlayableSegment = {
    type: 'speech' | 'pause';
    text?: string;
    voiceId?: string;
    durationMs?: number;
    label?: string;
};

const VOICE_IDS = [
    "21m00Tcm4TlvDq8ikWAM", // Rachel (Female, US)
    "2EiwWnXFnvU5JabPnv8n", // Clyde (Male, US)
    "D38z5RcWu1voky8WS1ja", // Fin (Male, Irish)
    "jsCqWAovK2zIkspEzxgS", // Freya (Female, UK)
    "z9fAnlkpzviPz146aGWa", // Glinda (Female, UK)
    "JBFqnCBrubYjRcCzjw8z", // George (Male, UK)
    "N2lVS1w4EtoT3dr4eOWO", // Callum (Male, US)
    "IKne3meq5aSn9XLyUdCD", // Charlie (Male, AU)
    "Xb7hH8MSALEjdAsw2z3g", // Alice (Female, UK)
    "XrExE9yKIg1WjnnRuCbN", // Matilda (Female, US)
];

const getVoiceIdForSpeaker = (speakerName: string) => {
    let hash = 0;
    for (let i = 0; i < speakerName.length; i++) {
        hash = speakerName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % VOICE_IDS.length;
    return VOICE_IDS[index];
};

export default function IeltsListeningCBT() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [testData, setTestData] = useState<ListeningPart[] | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [audioStarted, setAudioStarted] = useState(false);

    // Audio Player State
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [audioStatusText, setAudioStatusText] = useState("Ready to start");
    const abortControllerRef = useRef<AbortController | null>(null);

    // Exam State
    const [timeLeft, setTimeLeft] = useState(40 * 60); // 40 minutes total
    const [isReviewPhase, setIsReviewPhase] = useState(false);
    const [testFinished, setTestFinished] = useState(false);

    const [userAnswers, setUserAnswers] = useState<Record<number, string | string[]>>({});
    const [wordCountErrors, setWordCountErrors] = useState<Record<number, boolean>>({});

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const audioQueueStateRef = useRef<{ isRunning: boolean; segments: PlayableSegment[]; currentIndex: number }>({
        isRunning: false,
        segments: [],
        currentIndex: 0
    });

    // Format timer
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // Auto Submission / Timer logic
    useEffect(() => {
        if (audioStarted && !testFinished) {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 120 && !isReviewPhase) {
                        // Enter 2-minute review phase
                        setIsReviewPhase(true);
                        return prev - 1;
                    }
                    if (prev <= 1) {
                        setTestFinished(true);
                        setIsPlaying(false);
                        audioQueueStateRef.current.isRunning = false;
                        if (audioRef.current) audioRef.current.pause();
                        if (abortControllerRef.current) abortControllerRef.current.abort();
                        clearInterval(timerRef.current!);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [audioStarted, isReviewPhase, testFinished]);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setTestData(null);
        setAudioStarted(false);
        setIsPlaying(false);
        setProgress(0);
        setUserAnswers({});
        setTimeLeft(40 * 60);
        setIsReviewPhase(false);
        setTestFinished(false);

        try {
            const response = await fetch('/api/gemini/listening', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic: 'University Campus and Academic Research' })
            });

            const resData = await response.json();

            if (resData.listening) {
                setTestData(resData.listening);
            } else if (resData.error) {
                alert("Generation failed: " + resData.error);
                console.error("API Error Response:", resData.error);
            } else {
                alert("Generation failed. Invalid JSON structure returned.");
                console.error("Invalid Response:", resData);
            }
        } catch (err: any) {
            alert("API Error. " + err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const startAudioTest = async () => {
        if (!testData || audioStarted) return;
        setAudioStarted(true);
        setIsPlaying(true);

        // Unlock audio on Safari/iOS with user gesture
        if (audioRef.current) {
            audioRef.current.src = 'data:audio/mp3;base64,//OExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq';
            audioRef.current.volume = 0;
            await audioRef.current.play().catch(() => { });
            audioRef.current.pause();
            audioRef.current.volume = 1;
        }

        abortControllerRef.current = new AbortController();

        // 1. Build Queue
        const queue: PlayableSegment[] = [];
        const narratorVoice = "JBFqnCBrubYjRcCzjw8z"; // George

        queue.push({ type: 'speech', text: 'Welcome to the IELTS Listening Test. This test has four parts. You will have time to read the instructions and questions before you listen to each part.', voiceId: narratorVoice });

        testData.forEach((part) => {
            queue.push({ type: 'pause', durationMs: 1500 });
            queue.push({ type: 'speech', text: `Part ${part.part}. ${part.context}. First, you have some time to look at the questions.`, voiceId: narratorVoice });

            queue.push({ type: 'pause', durationMs: 15000 }); // Mock 15 sec reading time
            queue.push({ type: 'speech', text: `Now listen carefully and answer the questions.`, voiceId: narratorVoice });
            queue.push({ type: 'pause', durationMs: 500 });

            part.transcript.forEach((t) => {
                queue.push({ type: 'speech', text: t.text, voiceId: getVoiceIdForSpeaker(t.speaker), label: t.speaker });
                queue.push({ type: 'pause', durationMs: 500 });
            });

            queue.push({ type: 'pause', durationMs: 1000 });
            queue.push({ type: 'speech', text: `That is the end of Part ${part.part}. You now have half a minute to check your answers.`, voiceId: narratorVoice });
            queue.push({ type: 'pause', durationMs: 5000 }); // Mock 5 sec checking time
        });

        queue.push({ type: 'speech', text: `That is the end of the listening test. You now have two minutes to check all your answers.`, voiceId: narratorVoice });

        // 2. Play Queue Iteratively
        audioQueueStateRef.current = { isRunning: true, segments: queue, currentIndex: 0 };
        processQueue();
    };

    const processQueue = async () => {
        const state = audioQueueStateRef.current;
        if (!state.isRunning || state.currentIndex >= state.segments.length) {
            setIsPlaying(false);
            setAudioStatusText("Audio track finished.");
            return;
        }

        const segment = state.segments[state.currentIndex];

        // Update Progress UI (rough calculation)
        setProgress((state.currentIndex / state.segments.length) * 100);

        try {
            if (segment.type === 'pause') {
                setAudioStatusText("Pause...");
                await new Promise(resolve => {
                    const timeout = setTimeout(resolve, segment.durationMs);
                    abortControllerRef.current?.signal.addEventListener('abort', () => {
                        clearTimeout(timeout);
                        resolve(null);
                    });
                });
            } else if (segment.type === 'speech' && segment.text) {
                setAudioStatusText(`Playing ${segment.label || 'Narrator'}`);

                // Fetch Audio from TTS
                const res = await fetch('/api/elevenlabs', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: segment.text, voiceId: segment.voiceId }),
                    signal: abortControllerRef.current?.signal
                });

                if (res.ok && audioRef.current) {
                    const arrayBuffer = await res.arrayBuffer();
                    const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
                    const url = URL.createObjectURL(blob);

                    audioRef.current.src = url;
                    await new Promise((resolve, reject) => {
                        if (!audioRef.current) return resolve(null);
                        audioRef.current.onended = () => { URL.revokeObjectURL(url); resolve(null); };
                        audioRef.current.onerror = (e) => { URL.revokeObjectURL(url); resolve(null); };
                        audioRef.current.play().catch(resolve);

                        abortControllerRef.current?.signal.addEventListener('abort', () => {
                            audioRef.current?.pause();
                            resolve(null);
                        });
                    });
                }
            }

            if (state.isRunning) {
                state.currentIndex++;
                processQueue();
            }
        } catch (e: any) {
            if (e.name !== 'AbortError') {
                console.error("Audio Playback Error:", e);
                // Skip to next element on error instead of breaking the entire test
                if (state.isRunning) {
                    state.currentIndex++;
                    processQueue();
                }
            }
        }
    };

    // Word count validation helper
    const validateWordCount = (qNum: number, value: string, instruction: string) => {
        // Simple regex to find "NO MORE THAN X WORDS"
        const match = instruction.toUpperCase().match(/NO MORE THAN (ONE|TWO|THREE|FOUR) WORD/);
        if (match) {
            const limitStr = match[1];
            let limit = 3;
            if (limitStr === 'ONE') limit = 1;
            if (limitStr === 'TWO') limit = 2;
            if (limitStr === 'THREE') limit = 3;

            // Count words ignoring extra spaces
            const words = value.trim().split(/\s+/).filter(w => w.length > 0);

            if (words.length > limit) {
                setWordCountErrors(prev => ({ ...prev, [qNum]: true }));
            } else {
                setWordCountErrors(prev => ({ ...prev, [qNum]: false }));
            }
        }
    };

    const handleAnswerChange = (qNum: number, value: string, instruction: string = "") => {
        if (instruction) validateWordCount(qNum, value, instruction);
        setUserAnswers(prev => ({ ...prev, [qNum]: value }));
    };

    const renderQuestionInput = (q: Question) => {
        const type = q.type.toLowerCase();

        if (type.includes('completion') || type.includes('fill')) {
            const hasError = wordCountErrors[q.question_number];
            return (
                <div className="flex flex-col gap-1 w-full max-w-xs">
                    <input
                        type="text"
                        value={(userAnswers[q.question_number] as string) || ''}
                        onChange={(e) => handleAnswerChange(q.question_number, e.target.value, q.instruction)}
                        className={`w-full border-b-2 bg-transparent focus:outline-none px-2 py-1 text-lg font-medium transition-colors ${hasError ? 'border-red-500 text-red-500 bg-red-500/10' : 'border-gray-500 focus:border-blue-500 text-foreground'}`}
                        placeholder="Type answer..."
                        disabled={testFinished}
                    />
                    {hasError && <span className="text-xs text-red-500 font-bold flex items-center"><AlertTriangle className="w-3 h-3 mr-1" /> Word limit exceeded!</span>}
                </div>
            );
        }

        if (type.includes('multiple_choice') || type === 'matching') {
            if (!Array.isArray(q.options)) {
                return (
                    <div className="text-red-500 italic mt-4 text-sm font-medium">
                        (Options could not be loaded correctly from generation)
                    </div>
                );
            }
            return (
                <div className="space-y-3 mt-4">
                    {q.options.map((opt, oIdx) => {
                        const letter = String.fromCharCode(65 + oIdx);
                        const isSelected = userAnswers[q.question_number] === letter;
                        return (
                            <label key={oIdx} className={`flex items-start space-x-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? 'border-blue-500 bg-blue-500/5 shadow-sm' : 'border-border hover:bg-muted/50'} ${testFinished ? 'pointer-events-none opacity-80' : ''}`}>
                                <div className={`w-6 h-6 rounded-full border-2 flex shrink-0 items-center justify-center mt-0.5 ${isSelected ? 'border-blue-500 bg-blue-500' : 'border-muted-foreground'}`}>
                                    {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                </div>
                                <span className="text-base text-foreground font-medium"><strong className="text-blue-500 mr-2">{letter}.</strong> {opt}</span>
                                <input type="radio" name={`q-${q.question_number}`} className="hidden" onChange={() => handleAnswerChange(q.question_number, letter)} checked={isSelected} />
                            </label>
                        );
                    })}
                </div>
            );
        }

        if (type.includes('map') || type.includes('labelling')) {
            return (
                <div className="mt-4 flex flex-col md:flex-row gap-8 bg-muted/20 p-6 rounded-2xl border border-border">
                    {/* Dummy Map Visual */}
                    <div className="w-full md:w-1/2 aspect-square bg-white border-2 border-dashed border-gray-300 rounded-xl relative flex items-center justify-center">
                        <Map className="w-16 h-16 text-gray-200 absolute opacity-50" />
                        <div className="absolute top-1/4 left-1/4 w-10 h-10 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center font-bold text-gray-500">A</div>
                        <div className="absolute top-1/2 right-1/4 w-10 h-10 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center font-bold text-gray-500">B</div>
                        <div className="absolute bottom-1/4 left-1/3 w-10 h-10 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center font-bold text-gray-500">C</div>
                        <span className="text-xs text-gray-400 absolute bottom-2 right-2">Reference Map</span>
                    </div>
                    <div className="flex-1 flex flex-col justify-center gap-4">
                        <p className="text-sm text-muted-foreground italic mb-2">{q.layout_context || "Look at the map to answer."}</p>
                        <select
                            className="w-full p-4 border-2 border-border rounded-xl bg-background text-lg shadow-sm focus:border-blue-500 focus:outline-none"
                            value={(userAnswers[q.question_number] as string) || ""}
                            onChange={(e) => handleAnswerChange(q.question_number, e.target.value)}
                            disabled={testFinished}
                        >
                            <option value="" disabled>Select a letter on the map...</option>
                            {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(letter => (
                                <option key={letter} value={letter}>Location {letter}</option>
                            ))}
                        </select>
                    </div>
                </div>
            );
        }

        return <div className="text-red-500 italic">Unknown question type: {q.type}</div>;
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 text-slate-900 font-sans">

            {/* Hidden Audio Player */}
            <audio ref={audioRef} className="hidden" />

            {/* CBT Strict Header */}
            <header className="h-[72px] bg-[#1a2b4c] text-white px-6 flex items-center justify-between shadow-md shrink-0 z-30 sticky top-0">
                <div className="flex items-center gap-4">
                    <Headphones className="w-6 h-6 text-blue-300" />
                    <h1 className="font-bold text-xl tracking-tight hidden sm:block">IELTS Listening</h1>
                </div>

                {audioStarted && (
                    <div className={`flex items-center gap-3 px-6 py-2 rounded-full font-bold text-xl shadow-inner transition-colors ${isReviewPhase ? 'bg-red-500/20 text-red-200 border border-red-500/50' : 'bg-black/20 text-white'}`}>
                        <Clock className={`w-5 h-5 ${isReviewPhase ? 'animate-pulse text-red-300' : 'opacity-70'}`} />
                        {formatTime(timeLeft)}
                    </div>
                )}

                <div className="flex items-center gap-4">
                    {!testData && !isGenerating && (
                        <button onClick={handleGenerate} className="flex items-center space-x-2 text-sm font-bold bg-blue-500 hover:bg-blue-400 text-white px-5 py-2.5 rounded-lg transition-colors shadow-sm">
                            <Sparkles className="w-4 h-4" />
                            <span>Generate Mock Test JSON</span>
                        </button>
                    )}
                    {isGenerating && (
                        <div className="flex items-center text-blue-300 text-sm font-bold">
                            <Sparkles className="w-4 h-4 animate-spin mr-2" />
                            Drafting 40 Questions...
                        </div>
                    )}
                </div>
            </header>

            {/* CBT Sub-Header: Global Audio Player */}
            {testData && (
                <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-[72px] z-20 shadow-sm flex items-center justify-between gap-6">
                    {!audioStarted ? (
                        <div className="w-full flex justify-between items-center">
                            <p className="text-sm font-medium text-slate-600">The test will begin automatically when you are ready. You cannot pause the test once started.</p>
                            <button onClick={startAudioTest} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all active:scale-95 flex items-center">
                                <Play className="w-5 h-5 mr-2" fill="currentColor" />
                                START TEST
                            </button>
                        </div>
                    ) : (
                        <div className="w-full flex items-center gap-6">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                                {isPlaying ? <Volume2 className="w-6 h-6 text-blue-600 animate-pulse" /> : <CheckCircle2 className="w-6 h-6 text-green-600" />}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-bold text-slate-700 mb-2 flex justify-between">
                                    <span>{audioStatusText}</span>
                                    {isReviewPhase && <span className="text-red-500 font-bold uppercase text-xs tracking-wider">Review Phase (2 Mins)</span>}
                                </p>
                                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                    {/* Locked Scrubber */}
                                    <div
                                        className="h-full bg-blue-500 transition-all duration-300 ease-linear"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Main Content Area */}
            <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 pt-8 pb-32">
                {!testData && !isGenerating && (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                        <Headphones className="w-16 h-16 mb-4 opacity-20" />
                        <p className="text-lg">Click Generate to create a new authentic CBT Listening Mock Test.</p>
                    </div>
                )}

                {testData && testData.map((part) => (
                    <div key={part.part} className="mb-16 bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
                        {/* Part Header */}
                        <div className="bg-blue-50 border-b border-blue-100 px-8 py-5">
                            <h2 className="text-2xl font-black text-[#1a2b4c]">Part {part.part}</h2>
                            <p className="text-sm font-medium text-slate-500 mt-1">{part.context}</p>
                        </div>

                        {/* Questions List */}
                        <div className="p-8 space-y-12">
                            {part.questions.map((q) => (
                                <div key={q.question_number} id={`question-${q.question_number}`} className="flex flex-col md:flex-row gap-6 scroll-mt-40">
                                    <div className="w-10 h-10 shrink-0 bg-[#1a2b4c] text-white font-bold rounded-full flex items-center justify-center text-lg mt-1 shadow-sm">
                                        {q.question_number}
                                    </div>
                                    <div className="flex-1 w-full max-w-full">
                                        <div className="mb-3 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg inline-block">
                                            <p className="text-xs font-bold text-yellow-800 uppercase tracking-wider">{q.instruction}</p>
                                        </div>
                                        <h3 className="text-xl text-slate-800 font-medium leading-relaxed">{q.text}</h3>

                                        {/* Render distinct UI based on question type */}
                                        {renderQuestionInput(q)}

                                        {/* Show Answers if test is finished */}
                                        {testFinished && (
                                            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                                                <p className="text-sm font-bold text-green-800 mb-1">Correct Answer: {Array.isArray(q.correct_answer) ? q.correct_answer.join(', ') : q.correct_answer}</p>
                                                <p className="text-sm text-green-700 italic">{q.explanation}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </main>

            {/* CBT Footer Navigator: 40 Questions */}
            {testData && (
                <footer className="fixed bottom-0 left-0 right-0 bg-[#1a2b4c] border-t-4 border-blue-500 p-4 z-40 hidden md:block shadow-[0_-10px_40px_rgba(0,0,0,0.2)]">
                    <div className="max-w-6xl mx-auto flex gap-1 justify-center flex-wrap">
                        {Array.from({ length: 40 }).map((_, i) => {
                            const qNum = i + 1;
                            const isAnswered = !!userAnswers[qNum];
                            const hasWordError = wordCountErrors[qNum];

                            return (
                                <button
                                    key={qNum}
                                    onClick={() => {
                                        document.getElementById(`question-${qNum}`)?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className={`
                                        w-10 h-10 flex items-center justify-center font-bold text-sm rounded transition-all
                                        ${hasWordError ? 'bg-red-500 text-white animate-pulse' :
                                            isAnswered ? 'bg-blue-400 text-[#1a2b4c] ring-2 ring-white ring-inset' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}
                                    `}
                                >
                                    {qNum}
                                </button>
                            );
                        })}
                    </div>
                </footer>
            )}
        </div>
    );
}
