import { Trophy, Medal, Crown } from 'lucide-react';
import Image from 'next/image';

export default function LeaderboardPage() {
    const leaders = [
        { rank: 1, name: 'Alex Johnson', score: 14500, avatar: 'https://i.pravatar.cc/150?u=1' },
        { rank: 2, name: 'Sarah Chen', score: 13200, avatar: 'https://i.pravatar.cc/150?u=2' },
        { rank: 3, name: 'Miguel Silva', score: 12850, avatar: 'https://i.pravatar.cc/150?u=3' },
        { rank: 4, name: 'Emma Watson', score: 11400, avatar: 'https://i.pravatar.cc/150?u=4' },
        { rank: 5, name: 'David Kim', score: 10950, avatar: 'https://i.pravatar.cc/150?u=5' },
        { rank: 24, name: 'You', score: 2450, avatar: 'https://i.pravatar.cc/150?u=you', isYou: true },
    ];

    return (
        <div className="flex flex-col min-h-screen pt-16">
            <div className="container mx-auto px-4 py-16 max-w-4xl">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-500/10 rounded-full mb-6">
                        <Trophy className="w-10 h-10 text-yellow-500" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-4">Global Leaderboard</h1>
                    <p className="text-muted-foreground">Compete with students worldwide. Earn XP by completing practice modules and hitting daily streaks.</p>
                </div>

                <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                    {/* Header */}
                    <div className="grid grid-cols-12 gap-4 p-4 md:p-6 border-b border-border bg-muted/50 text-sm font-semibold text-muted-foreground">
                        <div className="col-span-2 md:col-span-1 text-center">Rank</div>
                        <div className="col-span-7 md:col-span-8">Student</div>
                        <div className="col-span-3 text-right">Total XP</div>
                    </div>

                    {/* List */}
                    <div className="divide-y divide-border">
                        {leaders.map((user) => (
                            <div
                                key={user.rank}
                                className={`grid grid-cols-12 gap-4 p-4 md:p-6 items-center transition-colors hover:bg-muted/30 ${user.isYou ? 'bg-primary/5 hover:bg-primary/10' : ''
                                    }`}
                            >
                                <div className="col-span-2 md:col-span-1 flex justify-center">
                                    {user.rank === 1 ? <Crown className="w-6 h-6 text-yellow-500" /> :
                                        user.rank === 2 ? <Medal className="w-6 h-6 text-gray-400" /> :
                                            user.rank === 3 ? <Medal className="w-6 h-6 text-amber-700" /> :
                                                <span className="font-bold text-muted-foreground">#{user.rank}</span>}
                                </div>

                                <div className="col-span-7 md:col-span-8 flex items-center space-x-4">
                                    <div className="relative w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full overflow-hidden border-2 border-border">
                                        <Image src={user.avatar} alt={user.name} fill className="object-cover" unoptimized />
                                    </div>
                                    <span className={`font-semibold md:text-lg ${user.isYou ? 'text-primary' : ''}`}>
                                        {user.name} {user.isYou && '(You)'}
                                    </span>
                                </div>

                                <div className="col-span-3 text-right">
                                    <span className="font-bold font-mono text-foreground bg-muted px-3 py-1 rounded-md text-sm md:text-base">
                                        {user.score.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
