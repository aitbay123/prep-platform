import Link from 'next/link';
import { Target, CheckCircle2 } from 'lucide-react';

export default function SatLandingPage() {
    return (
        <div className="flex flex-col min-h-screen pt-16">
            <div className="container mx-auto px-4 py-16 max-w-5xl">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-6">
                        <Target className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">SAT Preparation Hub</h1>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                        Master the digital SAT with adaptive AI questions, specialized reading split-screens, and our built-in math canvas.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-16">
                    <div className="bg-card p-8 rounded-2xl border border-border">
                        <h2 className="text-2xl font-bold mb-4">Reading & Writing</h2>
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-primary mr-3 shrink-0" /> <span className="text-muted-foreground">Authentic split-screen interface</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-primary mr-3 shrink-0" /> <span className="text-muted-foreground">AI-generated vocabulary and grammar questions</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-primary mr-3 shrink-0" /> <span className="text-muted-foreground">Detailed passage analysis and explanations</span></li>
                        </ul>
                        <Link href="/practice/sat/reading" className="w-full block text-center py-3 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary/20 transition-colors">
                            Practice Reading & Writing
                        </Link>
                    </div>

                    <div className="bg-card p-8 rounded-2xl border border-border">
                        <h2 className="text-2xl font-bold mb-4">Math</h2>
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-primary mr-3 shrink-0" /> <span className="text-muted-foreground">Integrated Desmos-like calculator</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-primary mr-3 shrink-0" /> <span className="text-muted-foreground">Digital scratchpad overlay</span></li>
                            <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-primary mr-3 shrink-0" /> <span className="text-muted-foreground">Student-produced response (grid-in) practice</span></li>
                        </ul>
                        <Link href="/practice/sat/math" className="w-full block text-center py-3 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary/20 transition-colors">
                            Practice Math
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
