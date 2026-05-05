import React, { useState } from 'react';
import { login, googleLogin, getProfile } from '../../services/api';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogIn, Loader2, Briefcase, Mail, Lock, ArrowRight, Star } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message || '';

    React.useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const u = JSON.parse(userStr);
                if (u?.is_superuser || u?.is_staff) {
                    navigate('/admin');
                } else {
                    navigate('/home');
                }
            } catch (e) {
                navigate('/home');
            }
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
            // Specifically store tokens separately if needed, but user object usually contains them as per user's provided response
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
        setError('');
        setLoading(true);
        try {
            const response = await login(formData);
            localStorage.setItem('user', JSON.stringify(response.data));
            // Assuming classic login also returns access/refresh
            if (response.data.access) localStorage.setItem('access_token', response.data.access);
            if (response.data.refresh) localStorage.setItem('refresh_token', response.data.refresh);

            if (response.data.is_superuser || response.data.is_staff) {
                navigate('/admin');
                return;
            }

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
            setError(err.response?.data?.message || err.response?.data?.error || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-background font-inter transition-colors duration-300">
            {/* Left Column: Image & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
                <img
                    src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                    alt="Office"
                    className="absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                <div className="relative z-10 flex flex-col justify-between p-16 w-full text-white">
                    <Link to="/" className="flex items-center gap-2 group w-fit">
                        <div className="bg-white p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-xl">
                            <Briefcase className="text-primary" size={28} />
                        </div>
                        <span className="text-3xl font-black font-outfit tracking-tighter text-white"><span className="text-primary">Job</span>Scope</span>
                    </Link>

                    <div>
                        <h1 className="text-6xl font-black font-outfit tracking-tighter leading-[0.9] mb-6">
                            Accelerate <br />
                            Your Tech <br />
                            <span className="text-white/70">Career.</span>
                        </h1>
                        <p className="max-w-md text-lg text-white/80 font-medium">
                            Discover opportunities, build a stronger resume with AI, and prepare for success with community support.
                        </p>
                    </div>

                    <div className="flex items-center gap-4 text-sm font-semibold text-white/60">
                        <span>© {new Date().getFullYear()} JobScope Inc.</span>
                        <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                        <span>Privacy Policy</span>
                    </div>
                </div>
            </div>

            {/* Right Column: Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-20 bg-background overflow-y-auto">
                <div className="w-full max-w-md animate-fade-in">
                    <div className="lg:hidden flex justify-center mb-12">
                        <Link to="/" className="flex items-center gap-2 group bg-card/50 backdrop-blur-md border border-border px-6 py-3 rounded-2xl shadow-xl">
                            <div className="bg-primary p-2 rounded-xl group-hover:scale-110 transition-transform shadow-lg">
                                <Briefcase className="text-white" size={24} />
                            </div>
                            <span className="text-2xl font-black font-outfit text-foreground tracking-tighter transition-colors duration-300"><span className="text-primary">Job</span>Scope</span>
                        </Link>
                    </div>

                    <div className="mb-10 text-left">
                        <h2 className="text-4xl font-black mb-3 tracking-tight text-foreground font-outfit">Welcome back to <span className="text-primary">Job</span>Scope</h2>
                        <p className="text-muted-foreground font-medium">Please enter your details to sign in.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {successMessage && (
                            <div className="bg-emerald-500/10 text-emerald-500 p-4 rounded-2xl text-sm font-bold border border-emerald-500/20 animate-fade-in">
                                {successMessage}
                            </div>
                        )}
                        {error && (
                            <div className="bg-red-500/10 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-500/20 animate-fade-in">
                                {error}
                            </div>
                        )}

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

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-sm font-black text-foreground uppercase tracking-wider opacity-60">Password</label>
                                <Link to="/forgot-password" underline="hover" className="text-xs font-black text-primary hover:text-primary-hover transition-colors">
                                    Forgot?
                                </Link>
                            </div>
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

                        <button
                            type="submit"
                            className="w-full bg-primary text-white py-5 rounded-2xl font-black text-sm hover:opacity-90 hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-70 group mt-4"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    Connect Now
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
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

                    <div className="mt-12 text-center pt-8 border-t border-border">
                        <p className="text-sm font-bold text-muted-foreground">
                            New to JobScope? <Link to="/register" className="text-primary font-black hover:underline decoration-2 underline-offset-8 ml-1">Create Account</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
