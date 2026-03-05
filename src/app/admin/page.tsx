"use client";

import { useState } from 'react';
import { CheckCircle2, XCircle, Search, Filter, PlayCircle, Eye } from 'lucide-react';

export default function AdminDashboard() {
    const [queue, setQueue] = useState([
        { id: '101', type: 'SAT Math', topic: 'Systems of Equations', diff: 'Hard', status: 'pending', text: 'If 5x - 3y = 10...' },
        { id: '102', type: 'IELTS Reading', topic: 'Renewable Energy', diff: 'Medium', status: 'pending', text: 'According to paragraph 2, wind power...' },
        { id: '103', type: 'SAT Reading', topic: 'Poetry Analysis', diff: 'Hard', status: 'pending', text: 'Which choice most logically completes the text...' },
    ]);

    const handleApprove = (id: string) => setQueue(q => q.filter(item => item.id !== id));
    const handleReject = (id: string) => setQueue(q => q.filter(item => item.id !== id));

    return (
        <div className="flex flex-col min-h-screen bg-background pt-16">
            <div className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Moderation Queue</h1>
                        <p className="text-muted-foreground">Review AI-generated questions before they are published to practice modules.</p>
                    </div>
                    <div className="flex space-x-3">
                        <button className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90">
                            <PlayCircle className="w-5 h-5" />
                            <span>Generate Batch</span>
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8 bg-card border border-border p-4 rounded-2xl shadow-sm">
                    <div className="relative flex-1">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search by topic or text..."
                            className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:border-primary"
                        />
                    </div>
                    <div className="flex gap-4">
                        <select className="bg-background border border-border rounded-xl px-4 py-2 focus:outline-none focus:border-primary">
                            <option>All Types</option>
                            <option>SAT</option>
                            <option>IELTS</option>
                        </select>
                        <button className="px-4 py-2 border border-border rounded-xl flex items-center bg-background hover:bg-muted font-medium transition-colors">
                            <Filter className="w-4 h-4 mr-2" /> Filter
                        </button>
                    </div>
                </div>

                {/* Queue List */}
                <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-muted/50 border-b border-border text-sm text-muted-foreground uppercase tracking-wider">
                                <th className="p-4 font-semibold">Test Type</th>
                                <th className="p-4 font-semibold">Topic</th>
                                <th className="p-4 font-semibold">Difficulty</th>
                                <th className="p-4 font-semibold">Preview Content</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {queue.map((item) => (
                                <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
                                    <td className="p-4 font-medium">
                                        <span className={`px-2 py-1 rounded-md text-xs font-bold ${item.type.includes('SAT') ? 'bg-primary/10 text-primary' : 'bg-blue-500/10 text-blue-500'}`}>
                                            {item.type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-foreground">{item.topic}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-md text-xs font-bold ${item.diff === 'Hard' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'
                                            }`}>
                                            {item.diff}
                                        </span>
                                    </td>
                                    <td className="p-4 text-muted-foreground truncate max-w-[200px]">{item.text}</td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end space-x-2">
                                            <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors" title="View Details">
                                                <Eye className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => handleApprove(item.id)} className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors" title="Approve & Publish">
                                                <CheckCircle2 className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => handleReject(item.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Reject">
                                                <XCircle className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {queue.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        Mod queue is empty! Great job.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
