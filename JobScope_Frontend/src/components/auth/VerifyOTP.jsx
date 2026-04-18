import React, { useState } from 'react';
import { verifyOtp, verifyResetOtp } from '../../services/api';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, Loader2, Briefcase, Mail } from 'lucide-react';

const VerifyOTP = () => {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email || '';
    const isReset = location.state?.isReset || false;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (otp.length !== 6) {
            setError('OTP must be 6 digits');
            return;
        }
        setError('');
        setLoading(true);
        try {
            if (isReset) {
                const response = await verifyResetOtp({ email, otp });
                if (response.data.message === "OTP verified successfully") {
                    navigate('/reset-password', { state: { email, otp } });
                }
            } else {
                const response = await verifyOtp({ email, otp });
                if (response.data.message === "Account verified successfully") {
                    navigate('/login', { state: { message: 'Verification successful! You can now login.' } });
                }
            }
        } catch (err) {
            const errorMsg = err.response?.data?.non_field_errors?.[0] ||
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Invalid OTP';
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

                <div className="bg-card p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden border border-border">
                    <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>

                    <div className="bg-primary/5 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                        <ShieldCheck className="text-primary" size={40} />
                    </div>

                    <h2 className="text-3xl font-black mb-3 tracking-tight text-foreground">Verify Email</h2>
                    <p className="text-muted-foreground font-medium mb-8">
                        We've sent a 6-digit verification code to <br />
                        <span className="text-foreground font-bold">{email}</span>
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {error && (
                            <div className="bg-red-500/10 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-500/20 italic">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <input
                                type="text"
                                maxLength="6"
                                className="w-full bg-input border-2 border-border rounded-3xl py-5 text-center text-4xl font-black tracking-[0.75rem] outline-none focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all text-foreground placeholder:text-muted"
                                placeholder="000000"
                                required
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                autoFocus
                            />
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">Enter the 6-digit code</p>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-primary text-white py-5 rounded-3xl font-black text-sm hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-70 group"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    Verify Account
                                    <ShieldCheck size={20} className="group-hover:rotate-12 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-border">
                        <p className="text-sm font-bold text-muted-foreground">
                            Didn't receive the email? <br />
                            <button
                                onClick={() => alert('Resend functionality planned')}
                                className="text-primary hover:underline decoration-2 underline-offset-4 mt-2 font-black inline-flex items-center gap-1"
                            >
                                Resend OTP
                            </button>
                        </p>
                    </div>
                </div>

                <Link to="/register" className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors">
                    <Mail size={16} />
                    Change email address
                </Link>
            </div>
        </div>
    );
};

export default VerifyOTP;
