import React, { useState } from 'react';
import { forgotPassword } from '../../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { KeyRound, Loader2, Briefcase, Mail, ArrowLeft, Send } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await forgotPassword({ email });
            if (response.data.message === "OTP sent to email") {
                navigate('/verify-otp', { state: { email, isReset: true } });
            } else {
                navigate('/verify-otp', { state: { email, isReset: true } });
            }
        } catch (err) {
            const errorMsg = err.response?.data?.non_field_errors?.[0] ||
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to send reset code';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background transition-colors duration-300 select-none">
            <div className="w-full max-w-md animate-fade-in text-center">
                <Link to="/" className="inline-flex items-center gap-2 mb-10 group bg-slate-900 px-8 py-4 rounded-[2rem] shadow-2xl">
                    <div className="bg-white p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-lg shadow-black/20">
                        <Briefcase className="text-primary" size={28} />
                    </div>
                    <span className="text-3xl font-black font-outfit text-white tracking-tighter">
                        <span className="text-primary">Job</span>Scope
                    </span>
                </Link>

                <div className="bg-card p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden text-left border border-border">
                    <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>

                    <div className="bg-primary/5 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                        <KeyRound className="text-primary" size={40} />
                    </div>

                    <h2 className="text-3xl font-black mb-3 tracking-tight text-center text-foreground">Reset Access</h2>
                    <p className="text-muted-foreground font-medium mb-10 text-center">
                        Enter your email and we'll send you a <br />
                        <span className="text-foreground font-bold italic">magic code</span> to regain access.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="bg-red-500/10 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-500/20 italic">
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
                                    className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder-muted"
                                    placeholder="name@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-primary text-white py-5 rounded-2xl font-black text-sm hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-70 group"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    Send Reset Code
                                    <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t border-border text-center">
                        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft size={16} />
                            Return to login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
