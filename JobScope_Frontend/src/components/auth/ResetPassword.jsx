import React, { useState } from 'react';
import { resetPassword } from '../../services/api';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Loader2, Briefcase, CheckCircle, ArrowRight } from 'lucide-react';

const ResetPassword = () => {
    const [formData, setFormData] = useState({
        new_password: '',
        confirm_password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email || '';
    const otp = location.state?.otp || '';

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.new_password !== formData.confirm_password) {
            setError("Passwords don't match");
            return;
        }
        setError('');
        setLoading(true);
        try {
            const response = await resetPassword({ email, otp, ...formData });
            if (response.data.message === "Password reset successful") {
                navigate('/login', { state: { message: 'Password reset successful! Please login with your new password.' } });
            } else {
                navigate('/login', { state: { message: 'Password reset successful! Please login with your new password.' } });
            }
        } catch (err) {
            const errorMsg = err.response?.data?.non_field_errors?.[0] ||
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to reset password';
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

                    <div className="bg-emerald-500/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                        <Lock className="text-emerald-500" size={40} />
                    </div>

                    <h2 className="text-3xl font-black mb-3 tracking-tight text-center text-foreground">New Password</h2>
                    <p className="text-muted-foreground font-medium mb-10 text-center">
                        Almost there! Create a strong <br />
                        <span className="text-foreground font-bold italic">new password</span> for your account.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="bg-red-500/10 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-500/20 italic">
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground ml-1 uppercase tracking-wider opacity-60">New Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="password"
                                    name="new_password"
                                    className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder-muted"
                                    placeholder="••••••••"
                                    required
                                    value={formData.new_password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground ml-1 uppercase tracking-wider opacity-60">Confirm Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="password"
                                    name="confirm_password"
                                    className="w-full pl-12 pr-4 py-4 bg-card border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder-muted"
                                    placeholder="••••••••"
                                    required
                                    value={formData.confirm_password}
                                    onChange={handleChange}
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
                                    Reset Password
                                    <CheckCircle size={20} className="group-hover:rotate-12 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t border-border text-center text-sm font-bold text-muted-foreground italic">
                        Secure your future with JobScope
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
