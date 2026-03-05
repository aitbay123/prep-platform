"use client";

import { Target, TrendingUp, AlertTriangle, CheckCircle, ChevronRight, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function ReviewPage() {
    return (
        <div className="flex flex-col min-h-screen pt-16">
            <div className="container mx-auto px-4 py-12 max-w-5xl">
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-bold mb-4">Test Review & Analysis</h1>
                    <p className="text-lg text-muted-foreground">SAT Practice Test 1 • Completed Oct 24, 2024</p>
                </div>

                {/* Global Score Banner */}
                <div className="bg-gradient-to-br from-primary/10 to-blue-500/10 border border-border p-8 md:p-12 rounded-3xl shadow-sm mb-12 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div>
                        <h2 className="text-2xl font-bold mb-2">Total Score</h2>
                        <p className="text-muted-foreground">You scored higher than 84% of students.</p>
                    </div>
                    <div className="flex items-end space-x-6">
                        <div className="text-center">
                            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
                                1420
                            </div>
                            <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mt-2">Scale: 400-1600</div>
                        </div>
                    </div>
                </div>

                {/* Section Breakdown Grid */}
                <div className="grid md:grid-cols-2 gap-8 mb-12">

                    {/* Reading & Writing */}
                    <div className="bg-card border border-border rounded-3xl p-8 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold">Reading & Writing</h3>
                            <span className="text-3xl font-bold text-primary">700</span>
                        </div>

                        <div className="space-y-6">
                            <div className="w-full bg-muted rounded-full h-3">
                                <div className="bg-primary h-3 rounded-full" style={{ width: '87.5%' }}></div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                                <div>
                                    <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Correct</div>
                                    <div className="text-2xl font-bold text-green-500">48/54</div>
                                </div>
                                <div>
                                    <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Time per Q</div>
                                    <div className="text-2xl font-bold">1m 12s</div>
                                </div>
                            </div>

                            <div className="pt-4 space-y-3 border-t border-border/50">
                                <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Topic Mastery</h4>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Information and Ideas</span>
                                    <span className="font-bold text-green-500">High</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Craft and Structure</span>
                                    <span className="font-bold text-yellow-500">Medium</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Expression of Ideas</span>
                                    <span className="font-bold text-green-500">High</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Standard English Conventions</span>
                                    <span className="font-bold text-green-500">High</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Math */}
                    <div className="bg-card border border-border rounded-3xl p-8 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold">Math</h3>
                            <span className="text-3xl font-bold text-blue-500">720</span>
                        </div>

                        <div className="space-y-6">
                            <div className="w-full bg-muted rounded-full h-3">
                                <div className="bg-blue-500 h-3 rounded-full" style={{ width: '90%' }}></div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                                <div>
                                    <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Correct</div>
                                    <div className="text-2xl font-bold text-green-500">40/44</div>
                                </div>
                                <div>
                                    <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Time per Q</div>
                                    <div className="text-2xl font-bold">1m 35s</div>
                                </div>
                            </div>

                            <div className="pt-4 space-y-3 border-t border-border/50">
                                <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Topic Mastery</h4>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Algebra</span>
                                    <span className="font-bold text-green-500">High</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Advanced Math</span>
                                    <span className="font-bold text-yellow-500">Medium</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Problem-Solving & Data</span>
                                    <span className="font-bold text-green-500">High</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span>Geometry and Trigonometry</span>
                                    <span className="font-bold text-red-500">Low</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Actionable Insights */}
                <h2 className="text-2xl font-bold mb-6 flex items-center"><BarChart3 className="mr-2 w-6 h-6" /> AI Insights & Next Steps</h2>
                <div className="bg-card border border-border rounded-xl overflow-hidden mb-12">
                    <div className="p-6 md:p-8 space-y-6">
                        <div className="flex items-start space-x-4">
                            <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                            </div>
                            <div>
                                <h4 className="font-bold text-lg mb-2 text-foreground">Critical Weakness: Geometry</h4>
                                <p className="text-muted-foreground leading-relaxed">You missed 4 geometry questions, largely relating to circle theorems. Reviewing inscribed angles and tangent properties could boost your math score by up to 30 points.</p>
                                <Link href="/practice/sat/math" className="inline-flex items-center text-primary font-semibold mt-3 hover:underline">
                                    Generate targeted Geometry practice <ChevronRight className="w-4 h-4 ml-1" />
                                </Link>
                            </div>
                        </div>

                        <div className="h-px w-full bg-border" />

                        <div className="flex items-start space-x-4">
                            <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center shrink-0">
                                <TrendingUp className="w-5 h-5 text-yellow-500" />
                            </div>
                            <div>
                                <h4 className="font-bold text-lg mb-2 text-foreground">Time Management Warning</h4>
                                <p className="text-muted-foreground leading-relaxed">You spent an average of 2m 14s on "Craft and Structure" reading questions, which is high. Practice skimming techniques to identify main claims faster.</p>
                                <Link href="/practice/sat/reading" className="inline-flex items-center text-primary font-semibold mt-3 hover:underline">
                                    Practice timed reading passages <ChevronRight className="w-4 h-4 ml-1" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
