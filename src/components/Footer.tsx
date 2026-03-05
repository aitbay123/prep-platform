import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
    return (
        <footer className="border-t border-border bg-muted/20 pt-12 pb-8">
            <div className="container mx-auto px-4 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    <div className="space-y-4">
                        <Link href="/" className="flex items-center space-x-2">
                            <div className="relative w-7 h-7">
                                <Image src="/logo.png" alt="PrepAI Logo" fill className="object-contain drop-shadow-sm" />
                            </div>
                            <span className="font-bold text-lg">PrepAI</span>
                        </Link>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            AI-powered adaptive learning platform designed to help you crush the SAT and IELTS exams.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4 text-foreground">Exams</h3>
                        <ul className="space-y-2">
                            <li><Link href="/sat" className="text-sm text-muted-foreground hover:text-primary transition-colors">SAT Prep</Link></li>
                            <li><Link href="/ielts" className="text-sm text-muted-foreground hover:text-primary transition-colors">IELTS Prep</Link></li>
                            <li><Link href="/practice" className="text-sm text-muted-foreground hover:text-primary transition-colors">Practice Tests</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4 text-foreground">Company</h3>
                        <ul className="space-y-2">
                            <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
                            <li><Link href="/blog" className="text-sm text-muted-foreground hover:text-primary transition-colors">Blog</Link></li>
                            <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-4 text-foreground">Legal</h3>
                        <ul className="space-y-2">
                            <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground mt-4">
                    <p>&copy; {new Date().getFullYear()} PrepAI platform. All rights reserved.</p>
                    <div className="flex items-center space-x-4 mt-4 md:mt-0">
                        <Link href="#" className="hover:text-foreground transition-colors">Twitter</Link>
                        <Link href="#" className="hover:text-foreground transition-colors">Discord</Link>
                        <Link href="#" className="hover:text-foreground transition-colors">Instagram</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
