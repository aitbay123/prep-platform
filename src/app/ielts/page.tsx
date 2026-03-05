import Link from 'next/link';
import { Globe, CheckCircle2, Sparkles } from 'lucide-react';

export default function IeltsLandingPage() {
    return (
        <div className="flex flex-col min-h-screen pt-16">
            <div className="container mx-auto px-4 py-16 max-w-5xl">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-500/10 rounded-full mb-6">
                        <Globe className="w-10 h-10 text-blue-500" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">IELTS Preparation Hub</h1>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
                        Target Band 9.0 with precise AI grading for writing tasks, interactive speaking dialogues, and comprehensive listening practice.
                    </p>

                    <button className="px-8 py-4 bg-purple-600 text-white font-bold rounded-xl shadow-lg shadow-purple-600/20 hover:bg-purple-700 hover:-translate-y-1 transition-all flex items-center mx-auto text-lg">
                        <Sparkles className="w-6 h-6 mr-3" />
                        Generate New Mock Test
                    </button>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-16">
                    <div className="bg-card p-8 rounded-2xl border border-border">
                        <h2 className="text-2xl font-bold mb-4">Reading & Writing</h2>
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 shrink-0" /> <span className="text-muted-foreground">AI grading for Task 1 (Academic/General) and Task 2</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 shrink-0" /> <span className="text-muted-foreground">Line-by-line grammar and vocabulary feedback</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 shrink-0" /> <span className="text-muted-foreground">True/False/Not Given reading logic breakdown</span></li>
                        </ul>
                        <Link href="/practice/ielts/writing" className="w-full block text-center py-3 bg-blue-500/10 text-blue-500 font-semibold rounded-lg hover:bg-blue-500/20 transition-colors">
                            Practice Reading & Writing
                        </Link>
                    </div>

                    <div className="bg-card p-8 rounded-2xl border border-border">
                        <h2 className="text-2xl font-bold mb-4">Listening & Speaking</h2>
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 shrink-0" /> <span className="text-muted-foreground">Synchronized audio player and question panel</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 shrink-0" /> <span className="text-muted-foreground">Real-time voice recording and transcription</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 shrink-0" /> <span className="text-muted-foreground">AI Examiner bot for interactive dialogue</span></li>
                        </ul>
                        <Link href="/practice/ielts/speaking" className="w-full block text-center py-3 bg-blue-500/10 text-blue-500 font-semibold rounded-lg hover:bg-blue-500/20 transition-colors">
                            Practice Listening & Speaking
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
