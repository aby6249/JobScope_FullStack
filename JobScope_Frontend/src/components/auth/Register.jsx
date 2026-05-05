import React, { useState } from 'react';
import { register } from '../../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Loader2, Briefcase, Mail, Lock, User, CheckCircle } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { googleLogin, getProfile } from '../../services/api';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirm_password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    React.useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            navigate('/home');
        }
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setLoading(true);
        setError('');
        try {
            const token = credentialResponse.credential;
            if (!token) {
                throw new Error('No Google credential received');
            }
            console.log('Sending token to backend:', token);
            const response = await googleLogin({ token });
            localStorage.setItem('user', JSON.stringify(response.data));
            localStorage.setItem('access_token', response.data.access);
            localStorage.setItem('refresh_token', response.data.refresh);

            try {
                const profileRes = await getProfile();
                const p = profileRes.data;
                if (!p.bio && !p.stack && (!p.skills || p.skills.length === 0)) {
                    navigate('/onboarding');
                } else {
                    navigate('/home');
                }
            } catch (profileErr) {
                navigate('/home');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Google login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError('Google login failed. Please try again.');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirm_password) {
            setError("Passwords don't match");
            return;
        }
        setError('');
        setLoading(true);
        try {
            await register(formData);
            navigate('/verify-otp', { state: { email: formData.email } });
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-background font-inter transition-colors duration-300">
            {/* Left Column: Image & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
                <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                    alt="Team Collaboration"
                    className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-10000 hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/20 to-transparent"></div>

                <div className="relative z-10 flex flex-col justify-between p-16 w-full text-white">
                    <Link to="/" className="flex items-center gap-2 group w-fit">
                        <div className="bg-white p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-xl">
                            <Briefcase className="text-primary" size={28} />
                        </div>
                        <span className="text-3xl font-black font-outfit tracking-tighter text-white"><span className="text-primary">Job</span>Scope</span>
                    </Link>

                    <div className="animate-fade-in">
                        <h1 className="text-7xl font-black font-outfit tracking-tighter leading-[0.85] mb-6 text-white">
                            Build Your <br />
                            Career with <br />
                            <span className="text-white/70">Confidence.</span>
                        </h1>
                        <p className="text-white/80 font-medium mb-10 max-w-sm">
                            From job discovery to interview success — everything in one place.
                        </p>
                        <div className="space-y-4">
                            {[
                                "Discover job platforms",
                                "Improve resumes",
                                "Get AI career assistance",
                                "Collaborate through communities"
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-3 text-white/90 font-semibold">
                                    <div className="bg-white/20 p-1 rounded-full backdrop-blur-md border border-white/20">
                                        <CheckCircle size={14} className="text-white" />
                                    </div>
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="text-sm font-bold text-white/40">© {new Date().getFullYear()} JobScope Inc. All rights reserved.</p>
                </div>
            </div>

            {/* Right Column: Registration Form */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-16 bg-background overflow-y-auto">
                <div className="w-full max-w-lg animate-fade-in">
                    <div className="lg:hidden flex justify-center mb-10">
                        <Link to="/" className="flex items-center gap-2 group bg-card/50 backdrop-blur-md border border-border px-6 py-3 rounded-2xl shadow-xl">
                            <div className="bg-primary p-2 rounded-xl group-hover:scale-110 transition-transform shadow-lg">
                                <Briefcase className="text-white" size={24} />
                            </div>
                            <span className="text-2xl font-black font-outfit text-foreground tracking-tighter transition-colors duration-300"><span className="text-primary">Job</span>Scope</span>
                        </Link>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-4xl font-black mb-3 tracking-tight text-foreground font-outfit">Join <span className="text-primary">Job</span>Scope</h2>
                        <p className="text-muted-foreground font-medium">Create an account and unlock endless possibilities.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="bg-red-500/10 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-500/20 italic animate-fade-in">
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground ml-1 uppercase tracking-wider opacity-60">Full Name</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="text"
                                    name="username"
                                    className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted shadow-sm"
                                    placeholder="username"
                                    required
                                    value={formData.username}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground ml-1 uppercase tracking-wider opacity-60">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="email"
                                    name="email"
                                    className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted shadow-sm"
                                    placeholder="name@example.com"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-black text-foreground ml-1 uppercase tracking-wider opacity-60">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                    <input
                                        type="password"
                                        name="password"
                                        className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted shadow-sm"
                                        placeholder="••••••••"
                                        required
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-black text-foreground ml-1 uppercase tracking-wider opacity-60">Confirm</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                    <input
                                        type="password"
                                        name="confirm_password"
                                        className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted shadow-sm"
                                        placeholder="••••••••"
                                        required
                                        value={formData.confirm_password}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-primary text-white py-5 rounded-3xl font-black text-sm hover:opacity-90 hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/30 flex items-center justify-center gap-3 disabled:opacity-70 group mt-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <UserPlus size={20} />
                                    Create My Account
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 flex items-center gap-4">
                        <div className="flex-1 h-px bg-border"></div>
                        <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">or</span>
                        <div className="flex-1 h-px bg-border"></div>
                    </div>

                    <div className="mt-8 flex justify-center">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            width="320px"
                            theme="filled_black"
                            shape="pill"
                            size="medium"
                        />
                    </div>

                    <div className="mt-8 text-center pt-6 border-t border-border">
                        <p className="text-sm font-bold text-muted-foreground">
                            Already have an account? <Link to="/login" className="text-primary font-black hover:underline decoration-2 underline-offset-8 ml-1">Log in</Link>
                        </p>
                    </div>

                    <p className="mt-8 text-center text-xs text-muted-foreground font-bold px-4 leading-relaxed italic">
                        By joining, you agree to our <span className="text-foreground underline cursor-pointer">Terms</span> and <span className="text-foreground underline cursor-pointer">Privacy Policy</span>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
