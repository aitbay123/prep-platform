import { Trophy, TrendingUp, Calendar, Zap, Target } from 'lucide-react';

export default function ProgressPage() {
    return (
        <div className="flex flex-col min-h-screen pt-16">
            <div className="container mx-auto px-4 py-16 max-w-5xl">
                <div className="flex flex-col md:flex-row items-center justify-between mb-12">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold mb-2">My Progress</h1>
                        <p className="text-muted-foreground">Track your learning journey and view recent performance.</p>
                    </div>
                    <div className="mt-6 md:mt-0 flex space-x-4">
                        <div className="bg-primary/10 px-4 py-2 rounded-xl flex items-center space-x-2">
                            <Zap className="w-5 h-5 text-primary" />
                            <span className="font-bold text-primary">12 Day Streak</span>
                        </div>
                        <div className="bg-yellow-500/10 px-4 py-2 rounded-xl flex items-center space-x-2">
                            <Trophy className="w-5 h-5 text-yellow-500" />
                            <span className="font-bold text-yellow-500">2,450 XP</span>
                        </div>
                    </div>
                </div>

                {/* Dashboard Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-card p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full border-4 border-primary flex items-center justify-center mb-4">
                            <span className="text-2xl font-bold">1420</span>
                        </div>
                        <h3 className="font-semibold text-lg">Est. SAT Score</h3>
                        <p className="text-sm text-muted-foreground mt-1">+40 pts this week</p>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full border-4 border-blue-500 flex items-center justify-center mb-4">
                            <span className="text-2xl font-bold">7.5</span>
                        </div>
                        <h3 className="font-semibold text-lg">Est. IELTS Band</h3>
                        <p className="text-sm text-muted-foreground mt-1">Ready for exam</p>
                    </div>

                    <div className="bg-card p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full border-4 border-green-500 flex items-center justify-center mb-4 text-green-500">
                            <Target className="w-8 h-8" />
                        </div>
                        <h3 className="font-semibold text-lg">Accuracy</h3>
                        <p className="text-sm text-muted-foreground mt-1">78% over last 50 Qs</p>
                    </div>
                </div>

                {/* Recent Activity */}
                <h2 className="text-2xl font-bold mb-6 flex items-center"><TrendingUp className="mr-2 w-6 h-6" /> Recent Activity</h2>
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="divide-y divide-border">
                        {[
                            { type: 'IELTS Writing Task 2', score: '7.0', date: 'Today', icon: <Target className="w-5 h-5 text-blue-500" /> },
                            { type: 'SAT Math section', score: '720/800', date: 'Yesterday', icon: <Target className="w-5 h-5 text-primary" /> },
                            { type: 'IELTS Listening Practice', score: '34/40', date: '2 days ago', icon: <Target className="w-5 h-5 text-blue-500" /> },
                            { type: 'SAT Reading Practice', score: '82%', date: '3 days ago', icon: <Target className="w-5 h-5 text-primary" /> },
                        ].map((activity, i) => (
                            <div key={i} className="p-4 md:p-6 flex items-center justify-between hover:bg-muted/30 transition-colors">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-muted p-3 rounded-lg overflow-hidden shrink-0">
                                        {activity.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-foreground">{activity.type}</h4>
                                        <p className="text-sm text-muted-foreground flex items-center mt-1">
                                            <Calendar className="w-3 h-3 mr-1" /> {activity.date}
                                        </p>
                                    </div>
                                </div>
                                <div className="font-bold text-lg bg-muted text-foreground px-3 py-1 rounded-md">
                                    {activity.score}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
