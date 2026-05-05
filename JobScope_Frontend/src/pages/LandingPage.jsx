import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { googleLogout } from '@react-oauth/google';
import { Users, Briefcase, MessageSquare, FileText, ArrowRight } from 'lucide-react';
import { logout } from '../services/api';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const LandingPage = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
    const [hoveredNavItem, setHoveredNavItem] = useState(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const hoverTimeout = useRef(null);

    const slides = [
        {
            url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200",
            title: "Unlock Your Potential",
            desc: "Expertly curated job boards at your fingertips."
        },
        {
            url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200",
            title: "Join the Community",
            desc: "Collaborate with talented developers worldwide."
        },
        {
            url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200",
            title: "Premium Opportunities",
            desc: "Connecting tech talent with top-tier companies."
        },
        {
            url: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=1200",
            title: "Career Elevation",
            desc: "Your journey to the next level starts here."
        },
        {
            url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200",
            title: "Future-Proof Success",
            desc: "Building a career with confidence and AI support."
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [slides.length]);

    const handleMouseEnter = (item) => {
        if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
        setHoveredNavItem(item);
    };

    const handleMouseLeave = () => {
        hoverTimeout.current = setTimeout(() => {
            setHoveredNavItem(null);
        }, 100);
    };

    useEffect(() => {
        if (user) {
            navigate('/home');
        }
    }, [user, navigate]);

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    const toggleTheme = () => setIsDark(!isDark);

    const handleLogout = async () => {
        try {
            const refresh = localStorage.getItem('refresh_token');
            if (refresh) {
                await logout({ refresh });
            }
        } catch (err) {
            console.error('Logout failed:', err);
        } finally {
            googleLogout();
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            navigate('/login');
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground font-inter transition-colors duration-300">
            <Navbar
                user={user}
                isDark={isDark}
                toggleTheme={toggleTheme}
                isDrawerOpen={isDrawerOpen}
                setIsDrawerOpen={setIsDrawerOpen}
                hoveredNavItem={hoveredNavItem}
                handleMouseEnter={handleMouseEnter}
                handleMouseLeave={handleMouseLeave}
                handleLogout={handleLogout}
                isProfileDrawerOpen={isProfileDrawerOpen}
                setIsProfileDrawerOpen={setIsProfileDrawerOpen}
            />

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4 relative overflow-hidden bg-background">
                <div className="absolute top-0 right-0 w-[50%] h-full bg-primary/5 dark:bg-primary/10 -skew-x-12 transform translate-x-1/4 hidden lg:block"></div>
                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                        <div className="text-left animate-fade-in font-outfit">
                            <h1 className="text-6xl md:text-7xl lg:text-8xl mb-6 font-black tracking-tighter leading-[0.9]">
                                Your Complete <br />
                                <span className="text-primary">Tech Career</span> Platform
                            </h1>
                            <p className="max-w-xl text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed font-medium">
                                Find the right job platforms, strengthen your resume with AI, and collaborate with developers worldwide.
                            </p>

                            <div className="flex flex-wrap gap-4">
                                <button
                                    onClick={() => navigate('/register')}
                                    className="px-8 py-4 bg-primary text-white rounded-2xl font-black text-sm hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/30 flex items-center gap-2 group"
                                >
                                    Get Started Free
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                                <button
                                    onClick={() => {
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                        handleMouseEnter('Platforms');
                                    }}
                                    className="px-8 py-4 bg-card border-2 border-border text-foreground rounded-2xl font-black text-sm hover:bg-muted/10 transition-all shadow-sm"
                                >
                                    Discover Platforms
                                </button>
                            </div>
                        </div>

                        {/* Slider Column */}
                        <div className="relative animate-fade-in [animation-delay:300ms]">
                            <div className="relative aspect-[4/5] sm:aspect-square md:aspect-[4/3] lg:aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-4 border-card">
                                {slides.map((slide, index) => (
                                    <div
                                        key={index}
                                        className={`absolute inset-0 transition-all duration-1000 transform ${index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}
                                    >
                                        <img
                                            src={slide.url}
                                            alt={slide.title}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 lg:p-12">
                                            <h3 className="text-white text-3xl font-black font-outfit mb-2 tracking-tight">{slide.title}</h3>
                                            <p className="text-white/70 text-sm font-bold uppercase tracking-widest">{slide.desc}</p>
                                        </div>
                                    </div>
                                ))}

                                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
                                    {slides.map((_, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setCurrentSlide(index)}
                                            className={`h-1.5 transition-all duration-300 rounded-full ${index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/40'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-secondary rounded-[2rem] -z-10 blur-2xl opacity-50"></div>
                            <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary rounded-[2rem] -z-10 blur-2xl opacity-50"></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-24 px-4 bg-background">
                <div className="max-w-7xl mx-auto text-foreground">
                    <div className="text-center mb-16 px-4">
                        <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight font-outfit">Why Choose JobScope?</h2>
                        <p className="text-muted-foreground max-w-xl mx-auto font-medium">We provide the tools and network you need to succeed in today's competitive job market.</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div className="flex flex-col items-center text-center group cursor-pointer">
                            <div className="w-20 h-20 rounded-full border border-foreground/20 flex items-center justify-center mb-4 group-hover:border-primary group-hover:bg-primary/5 transition-all duration-300 shadow-sm">
                                <Users size={32} className="text-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-bold tracking-tight text-foreground/80 group-hover:text-foreground transition-colors">Join your work community</span>
                        </div>
                        <div className="flex flex-col items-center text-center group cursor-pointer">
                            <div className="w-20 h-20 rounded-full border border-foreground/20 flex items-center justify-center mb-4 group-hover:border-primary group-hover:bg-primary/5 transition-all duration-300 shadow-sm">
                                <Briefcase size={32} className="text-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-bold tracking-tight text-foreground/80 group-hover:text-foreground transition-colors">Find and apply to jobs</span>
                        </div>
                        <div className="flex flex-col items-center text-center group cursor-pointer">
                            <div className="w-20 h-20 rounded-full border border-foreground/20 flex items-center justify-center mb-4 group-hover:border-primary group-hover:bg-primary/5 transition-all duration-300 shadow-sm">
                                <MessageSquare size={32} className="text-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-bold tracking-tight text-foreground/80 group-hover:text-foreground transition-colors">Search company reviews</span>
                        </div>
                        <div className="flex flex-col items-center text-center group cursor-pointer">
                            <div className="w-20 h-20 rounded-full border border-foreground/20 flex items-center justify-center mb-4 group-hover:border-primary group-hover:bg-primary/5 transition-all duration-300 shadow-sm">
                                <FileText size={32} className="text-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-bold tracking-tight text-foreground/80 group-hover:text-foreground transition-colors">Compare ATS resumes</span>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default LandingPage;
