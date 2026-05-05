import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, User, LogOut, Sun, Moon, X, LogIn, ChevronRight, MessageSquare, FileText, Search, Bell } from 'lucide-react';
import ProfileDrawer from './ProfileDrawer';
import NotificationDrawer from './NotificationDrawer';
import { getNotifications } from '../../services/api';
import platformsIllustration from '../../assets/platforms.png';
import resumeIllustration from '../../assets/resume.png';
import communityIllustration from '../../assets/community.png';

const Navbar = ({
    user,
    isDark,
    toggleTheme,
    isDrawerOpen,
    setIsDrawerOpen,
    hoveredNavItem,
    handleMouseEnter,
    handleMouseLeave,
    handleLogout,
    isProfileDrawerOpen,
    setIsProfileDrawerOpen
}) => {
    const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = React.useState(false);
    const [notifications, setNotifications] = React.useState([]);

    React.useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 60000); // Poll every minute
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const res = await getNotifications();
            setNotifications(res.data);
        } catch (err) {
            console.error('Failed to fetch notifications in navbar:', err);
        }
    };

    const unseenCount = notifications.filter(n => !n.is_seen).length;

    return (
        <>
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-card/70 backdrop-blur-lg border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-primary p-2 rounded-lg">
                            <Briefcase className="text-white" size={24} />
                        </div>
                        <span className="text-2xl font-black font-outfit text-foreground tracking-tighter transition-colors duration-300"><span className="text-primary">Job</span>Scope</span>
                    </div>
                    <ul className="hidden md:flex items-center gap-8 text-sm font-bold nav-links relative h-full mt-2">
                        {['Platforms', 'Resume Tools', 'Community'].map((item) => (
                            <li
                                key={item}
                                onMouseEnter={() => handleMouseEnter(item)}
                                onMouseLeave={handleMouseLeave}
                                className="cursor-pointer hover:text-primary transition-colors h-full flex items-center relative group text-foreground"
                            >
                                {item}
                                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                            </li>
                        ))}
                    </ul>
                    <div className="flex items-center gap-4">
                        {/* Mobile Search Icon */}
                        <button className="md:hidden p-2 rounded-xl bg-muted/10 border border-border text-muted-foreground transition-all">
                            <Search size={20} />
                        </button>

                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl bg-card border border-border text-foreground transition-all shadow-sm hover:scale-110 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40 active:scale-95 group"
                            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        >
                            {isDark ? <Sun size={20} className="group-hover:rotate-45 transition-transform" /> : <Moon size={20} className="group-hover:-rotate-12 transition-transform" />}
                        </button>

                        {user && (
                            <button
                                onClick={() => setIsNotificationDrawerOpen(true)}
                                className="p-2.5 rounded-xl bg-card border border-border text-foreground transition-all shadow-sm hover:scale-110 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40 active:scale-95 relative group"
                                title="Notifications"
                            >
                                <Bell size={20} className="group-hover:animate-swing" />
                                {unseenCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-card animate-bounce">
                                        {unseenCount}
                                    </span>
                                )}
                            </button>
                        )}

                        {user ? (
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setIsProfileDrawerOpen(true)}
                                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted/10 rounded-full border border-border hover:bg-muted/20 transition-all"
                                >
                                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                                        <User className="text-white" size={14} />
                                    </div>
                                    <span className="text-xs font-bold text-foreground">{user?.username || user?.email?.split('@')[0] || 'User'}</span>
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all border border-red-500/20"
                                    title="Logout"
                                >
                                    <LogOut size={20} />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsDrawerOpen(true)}
                                className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary transition-all border border-primary/20"
                                title="Account Options"
                            >
                                <User size={20} />
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mega Menu Flyout */}
            <div
                className={`fixed top-[64px] left-0 w-full z-40 transition-all duration-150 pointer-events-none ${hoveredNavItem ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-2 invisible'}`}
                onMouseEnter={() => handleMouseEnter(hoveredNavItem)}
                onMouseLeave={handleMouseLeave}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-center pt-2">
                    <div className="bg-card border border-border rounded-3xl shadow-2xl overflow-hidden pointer-events-auto flex items-center w-full max-w-2xl animate-fade-in border-t-primary/20">
                        <div className="flex-1 p-8 lg:p-10">
                            <h3 className="text-2xl font-black font-outfit mb-3 tracking-tight text-foreground">
                                {hoveredNavItem === 'Platforms' && "Discover Platforms"}
                                {hoveredNavItem === 'Resume Tools' && "Perfect Your Resume"}
                                {hoveredNavItem === 'Community' && "Join the Hub"}
                            </h3>
                            <p className="text-base text-muted-foreground font-medium mb-6 leading-relaxed">
                                {hoveredNavItem === 'Platforms' && "Access specialized job boards and company sites tailored to your tech stack."}
                                {hoveredNavItem === 'Resume Tools' && "Use AI to optimize your resume for applicant tracking systems (ATS)."}
                                {hoveredNavItem === 'Community' && "Connect with other tech professionals, share insights, and get answers."}
                            </p>
                            <Link to="/register" className="text-primary font-black flex items-center gap-2 hover:gap-3 transition-all">
                                Get Started <ChevronRight size={20} />
                            </Link>
                        </div>
                        <div className="hidden sm:block w-72 h-full bg-muted/5 p-8">
                            <img
                                src={
                                    hoveredNavItem === 'Platforms' ? platformsIllustration :
                                        hoveredNavItem === 'Resume Tools' ? resumeIllustration :
                                            communityIllustration
                                }
                                alt="Illustration"
                                className="w-full h-32 object-contain animate-float"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar Drawer */}
            <div
                className={`fixed inset-0 z-[100] transition-visibility duration-300 ${isDrawerOpen ? 'visible' : 'invisible'}`}
            >
                {/* Backdrop */}
                <div
                    className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isDrawerOpen ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setIsDrawerOpen(false)}
                />

                {/* Drawer Menu */}
                <div
                    className={`absolute right-0 top-0 h-full w-80 bg-card border-l border-border shadow-2xl transition-transform duration-300 transform ${isDrawerOpen ? 'translate-x-0' : '-translate-x-full'}`}
                >
                    <div className="p-6 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-10">
                            <h3 className="text-xl font-black font-outfit tracking-tight text-foreground">Account</h3>
                            <button
                                onClick={() => setIsDrawerOpen(false)}
                                className="p-2 rounded-full hover:bg-muted/20 transition-colors text-foreground"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1">
                            <div className="mb-8 p-6 rounded-3xl bg-primary/5 border border-primary/10 text-center">
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-primary/20">
                                    <User className="text-primary" size={32} />
                                </div>
                                <p className="text-sm font-bold text-muted-foreground mb-1">Welcome to JobScope</p>
                                <p className="text-xs font-medium text-muted-foreground/60 italic">Your gateway to tech success</p>
                            </div>

                            <div className="space-y-3">
                                <Link
                                    to="/login"
                                    className="flex items-center justify-between w-full p-4 rounded-2xl bg-primary text-white font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 group"
                                >
                                    <span className="flex items-center gap-3">
                                        <LogIn size={18} />
                                        Sign In
                                    </span>
                                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </Link>

                                <Link
                                    to="/register"
                                    className="flex items-center justify-between w-full p-4 rounded-2xl bg-card border-2 border-border text-foreground font-bold hover:bg-muted/10 transition-all group"
                                >
                                    <span className="flex items-center gap-3">
                                        <User size={18} className="text-primary" />
                                        Create Account
                                    </span>
                                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-border">
                            <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/10">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest ml-2">App Theme</span>
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 rounded-xl bg-card border border-border text-foreground transition-all shadow-sm"
                                >
                                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Drawer Component */}
            <ProfileDrawer
                isOpen={isProfileDrawerOpen}
                onClose={() => setIsProfileDrawerOpen(false)}
                onLogout={handleLogout}
            />

            {/* Notification Drawer Component */}
            <NotificationDrawer
                isOpen={isNotificationDrawerOpen}
                onClose={() => {
                    setIsNotificationDrawerOpen(false);
                    fetchNotifications(); // Refresh count when closing
                }}
            />
        </>
    );
};

export default Navbar;
