import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Sparkles, FileText, Target, MessageSquare, ArrowLeft, Loader2, Check, X, ChevronRight, Briefcase, Upload, FileJson } from 'lucide-react';

const AI_BASE_URL = import.meta.env.VITE_AI_URL ? `${import.meta.env.VITE_AI_URL}/ai` : 'http://localhost:8001/ai';

const AIAssistant = () => {
    const [activeTool, setActiveTool] = useState(null); // 'ats', 'cover-letter', 'interview'
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);

    // Form states
    const [atsData, setAtsData] = useState({ 
        resume_text: '', 
        job_description: '', 
        user_experience: '2', 
        user_stack: [],
        inputMethod: 'text', // 'text' or 'file'
        resume_file: null
    });
    const [clData, setClData] = useState({ name: '', role: '', company: '', skills: [] });
    const [iqData, setIqData] = useState({ role: '', experience: '2', tech_stack: [] });

    const [skillInput, setSkillInput] = useState('');

    const handleBack = () => {
        if (step > 1 && !result) {
            setStep(step - 1);
        } else {
            setActiveTool(null);
            setStep(1);
            setResult(null);
        }
    };

    const addSkill = (setState, stateKey, currentArray) => {
        const trimmed = skillInput.trim();
        if (trimmed && !currentArray.includes(trimmed)) {
            setState(prev => ({ ...prev, [stateKey]: [...currentArray, trimmed] }));
        }
        setSkillInput('');
    };

    const removeSkill = (setState, stateKey, currentArray, skillToRemove) => {
        setState(prev => ({ ...prev, [stateKey]: currentArray.filter(s => s !== skillToRemove) }));
    };

    const handleAtsSubmit = async () => {
        setIsLoading(true);
        try {
            let res;
            if (atsData.inputMethod === 'text') {
                res = await axios.post(`${AI_BASE_URL}/ats-check`, {
                    ...atsData,
                    resume_text: atsData.resume_text.trim(),
                    job_description: atsData.job_description.trim(),
                    user_experience: parseInt(atsData.user_experience, 10)
                });
            } else {
                if (!atsData.resume_file) {
                    toast.error("Please upload a resume file");
                    setIsLoading(false);
                    return;
                }
                const formData = new FormData();
                formData.append("resume_file", atsData.resume_file);
                formData.append("job_description", atsData.job_description.trim());
                formData.append("user_experience", parseInt(atsData.user_experience, 10));
                formData.append("user_stack", atsData.user_stack.join(","));

                res = await axios.post(`${AI_BASE_URL}/ats-check-file`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            setResult(res.data);
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to analyze resume");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClSubmit = async () => {
        setIsLoading(true);
        try {
            const res = await axios.post(`${AI_BASE_URL}/cover-letter`, clData);
            setResult(res.data);
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to generate cover letter");
        } finally {
            setIsLoading(false);
        }
    };

    const handleIqSubmit = async () => {
        setIsLoading(true);
        try {
            const res = await axios.post(`${AI_BASE_URL}/interview-questions`, {
                ...iqData,
                experience: parseInt(iqData.experience, 10)
            });
            setResult(res.data);
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to generate questions");
        } finally {
            setIsLoading(false);
        }
    };

    const renderSkillsInput = (setState, stateKey, currentArray) => (
        <div className="space-y-3">
            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Top Skills & Tech Stack</label>
            {currentArray.length > 0 && (
                <div className="flex flex-wrap gap-2 p-4 bg-muted/5 rounded-2xl border border-border">
                    {currentArray.map((skill, i) => (
                        <span key={i} className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-primary text-white text-[10px] font-black uppercase shadow-lg shadow-primary/20">
                            {skill}
                            <button onClick={() => removeSkill(setState, stateKey, currentArray, skill)} className="p-0.5 hover:bg-white/20 rounded-md transition-colors">
                                <X size={12} />
                            </button>
                        </span>
                    ))}
                </div>
            )}
            <div className="flex gap-2">
                <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill(setState, stateKey, currentArray);
                        }
                    }}
                    className="w-full pl-4 pr-4 py-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted"
                    placeholder="Type a skill and press Enter..."
                />
                <button
                    onClick={() => addSkill(setState, stateKey, currentArray)}
                    className="px-6 py-4 bg-muted/20 text-foreground font-black text-xs uppercase tracking-widest rounded-2xl border-2 border-border hover:bg-muted/30 transition-colors"
                >
                    Add
                </button>
            </div>
        </div>
    );

    const renderAtsWizard = () => {
        if (result) {
            return (
                <div className="space-y-6 animate-fade-in relative z-10 w-full">
                    <div className="bg-primary/5 border border-primary/20 p-6 rounded-3xl">
                        <h2 className="text-4xl font-black text-primary mb-2 text-center">{result.ats_score}%</h2>
                        <p className="text-center font-bold text-sm uppercase tracking-widest text-muted-foreground mb-6">Match Score</p>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-card p-4 rounded-2xl border border-border">
                                <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-2">Compatibility</h3>
                                <p className="font-black text-sm text-emerald-500">{result.compatibility}</p>
                            </div>
                            <div className="bg-card p-4 rounded-2xl border border-border">
                                <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-2">Recommendation</h3>
                                <p className="font-black text-sm text-foreground whitespace-pre-wrap">{result.recommendation}</p>
                            </div>
                        </div>

                        {result.missing_skills?.length > 0 && (
                            <div className="mt-6">
                                <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-3">Missing Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                    {result.missing_skills.map((skill, i) => (
                                        <span key={i} className="px-3 py-1 bg-rose-500/10 text-rose-500 rounded-lg text-xs font-bold border border-rose-500/20">{skill}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {result.suggestions?.length > 0 && (
                            <div className="mt-6">
                                <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-3">Actionable Feedback</h3>
                                <ul className="space-y-2">
                                    {result.suggestions.map((sug, i) => (
                                        <li key={i} className="text-sm font-medium flex items-start gap-2 bg-card p-3 rounded-lg border border-border">
                                            <Target size={16} className="text-primary mt-0.5 shrink-0" />
                                            {sug}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        switch (step) {
            case 1:
                return (
                    <div className="space-y-6 animate-fade-in w-full">
                        <div className="text-[8px] text-muted-foreground opacity-50">V2-FILESUPPORT-DEBUG</div>
                        {/* Input Method Toggle */}
                        <div className="flex bg-muted/20 p-1 rounded-2xl border border-border">
                            <button
                                onClick={() => setAtsData({ ...atsData, inputMethod: 'text' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${atsData.inputMethod === 'text' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:bg-muted/30'}`}
                            >
                                <FileText size={16} /> Paste Text
                            </button>
                            <button
                                onClick={() => setAtsData({ ...atsData, inputMethod: 'file' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${atsData.inputMethod === 'file' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:bg-muted/30'}`}
                            >
                                <Upload size={16} /> Upload File
                            </button>
                        </div>

                        {atsData.inputMethod === 'text' ? (
                            <div className="space-y-4">
                                <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Your Resume Content</label>
                                <textarea
                                    value={atsData.resume_text}
                                    onChange={(e) => setAtsData({ ...atsData, resume_text: e.target.value })}
                                    className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-medium text-sm text-foreground min-h-[160px] resize-none"
                                    placeholder="Paste your full resume text here..."
                                />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Upload Resume (PDF, DOCX, TXT)</label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        accept=".pdf,.docx,.txt"
                                        onChange={(e) => setAtsData({ ...atsData, resume_file: e.target.files[0] })}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className={`w-full p-10 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 transition-all ${atsData.resume_file ? 'border-primary bg-primary/5' : 'border-border bg-muted/10 group-hover:border-primary/50 group-hover:bg-muted/20'}`}>
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${atsData.resume_file ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                                            {atsData.resume_file ? <Check size={32} /> : <Upload size={32} />}
                                        </div>
                                        <div className="text-center">
                                            <p className="font-black text-sm text-foreground mb-1">
                                                {atsData.resume_file ? atsData.resume_file.name : "Click or drag to upload"}
                                            </p>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                {atsData.resume_file ? `${(atsData.resume_file.size / 1024).toFixed(1)} KB` : "Supports PDF, DOCX, TXT up to 5MB"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-4 animate-fade-in w-full">
                        <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Target Job Description</label>
                        <textarea
                            value={atsData.job_description}
                            onChange={(e) => setAtsData({ ...atsData, job_description: e.target.value })}
                            className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-medium text-sm text-foreground min-h-[160px] resize-none"
                            placeholder="Paste the job requirements you are applying for..."
                        />
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-6 animate-fade-in w-full">
                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Years of Experience</label>
                            <div className="relative group">
                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" size={20} />
                                <select
                                    value={atsData.user_experience}
                                    onChange={(e) => setAtsData({ ...atsData, user_experience: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground appearance-none cursor-pointer"
                                >
                                    <option value="1">1 Year</option>
                                    <option value="2">2 Years</option>
                                    <option value="3">3 Years</option>
                                    <option value="5">5+ Years</option>
                                </select>
                            </div>
                        </div>
                        {renderSkillsInput(setAtsData, 'user_stack', atsData.user_stack)}
                    </div>
                );
            default: return null;
        }
    };

    const renderClWizard = () => {
        if (result) {
            return (
                <div className="space-y-6 animate-fade-in relative z-10 w-full">
                    <div className="bg-primary/5 border border-primary/20 p-6 rounded-3xl">
                        <h3 className="font-bold text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                            <Sparkles size={16} /> Generated Cover Letter
                        </h3>
                        <div className="bg-card p-6 rounded-2xl border border-border whitespace-pre-wrap text-sm leading-relaxed">
                            {result.cover_letter}
                        </div>
                        <button onClick={() => navigator.clipboard.writeText(result.cover_letter).then(() => toast.success("Copied!"))} className="mt-4 px-6 py-3 bg-card border-2 border-border text-foreground rounded-xl font-bold text-xs uppercase hover:bg-muted transition-colors w-full">
                            Copy to Clipboard
                        </button>
                    </div>
                </div>
            );
        }

        switch (step) {
            case 1:
                return (
                    <div className="space-y-4 animate-fade-in w-full">
                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Your Name</label>
                            <input type="text" value={clData.name} onChange={(e) => setClData({ ...clData, name: e.target.value })} className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm" placeholder="e.g. John Doe" />
                        </div>
                        <div className="space-y-2 mt-4">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Target Role</label>
                            <input type="text" value={clData.role} onChange={(e) => setClData({ ...clData, role: e.target.value })} className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm" placeholder="e.g. Frontend Developer" />
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-4 animate-fade-in w-full">
                        <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Target Company</label>
                        <input type="text" value={clData.company} onChange={(e) => setClData({ ...clData, company: e.target.value })} className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm" placeholder="e.g. Google, Microsoft..." />
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-6 animate-fade-in w-full">
                        {renderSkillsInput(setClData, 'skills', clData.skills)}
                    </div>
                );
            default: return null;
        }
    };

    const renderIqWizard = () => {
        if (result) {
            return (
                <div className="space-y-6 animate-fade-in relative z-10 w-full">
                    <div className="bg-primary/5 border border-primary/20 p-6 rounded-3xl">
                        <h3 className="font-bold text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                            <Target size={16} /> Interview Questions & Answers
                        </h3>
                        <div className="space-y-6">
                            {Array.isArray(result.questions) ? result.questions.map((q, idx) => (
                                <div key={idx} className="bg-card p-6 rounded-2xl border border-border whitespace-pre-wrap text-sm leading-relaxed bg-slate-900 text-white space-y-2">
                                    <div className="font-bold text-primary">Q: {q.question}</div>
                                    <div className="text-gray-300">A: {q.answer}</div>
                                </div>
                            )) : (
                                <div className="bg-card p-6 rounded-2xl border border-border whitespace-pre-wrap text-sm leading-relaxed bg-slate-900 text-white">
                                    {String(result.questions)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            );
        }

        switch (step) {
            case 1:
                return (
                    <div className="space-y-4 animate-fade-in w-full">
                        <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Target Role</label>
                        <input type="text" value={iqData.role} onChange={(e) => setIqData({ ...iqData, role: e.target.value })} className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm" placeholder="e.g. React Developer" />
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-4 animate-fade-in w-full">
                        <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Years of Experience</label>
                        <select value={iqData.experience} onChange={(e) => setIqData({ ...iqData, experience: e.target.value })} className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm">
                            <option value="1">1 Year</option>
                            <option value="2">2 Years</option>
                            <option value="3">3 Years</option>
                            <option value="5">5+ Years</option>
                        </select>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-6 animate-fade-in w-full">
                        {renderSkillsInput(setIqData, 'tech_stack', iqData.tech_stack)}
                    </div>
                );
            default: return null;
        }
    };

    if (!activeTool) {
        return (
            <div className="space-y-10 animate-fade-in pb-20 w-full max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black font-outfit tracking-tight mb-2 flex items-center gap-3">
                            <Sparkles className="text-primary" size={32} /> AI Tools
                        </h1>
                        <p className="text-muted-foreground font-medium max-w-xl">
                            Supercharge your career prep with AI. Check your resume's ATS compatibility, generate custom cover letters, and practice tailored interview questions.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div onClick={() => { setActiveTool('ats'); setStep(1); }} className="cursor-pointer group relative p-8 rounded-[2.5rem] border-2 bg-card border-border hover:border-primary/50 hover:-translate-y-1 transition-all shadow-sm hover:shadow-2xl hover:shadow-primary/10">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex flex-col items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <FileText size={28} />
                        </div>
                        <h3 className="text-xl font-black tracking-tight mb-2 group-hover:text-primary transition-colors">ATS Checker</h3>
                        <p className="text-sm font-medium text-muted-foreground">Compare your resume against a job description to get an ATS compatibility score and actionable feedback.</p>
                    </div>

                    <div onClick={() => { setActiveTool('cover-letter'); setStep(1); }} className="cursor-pointer group relative p-8 rounded-[2.5rem] border-2 bg-card border-border hover:border-emerald-500/50 hover:-translate-y-1 transition-all shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex flex-col items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <MessageSquare size={28} />
                        </div>
                        <h3 className="text-xl font-black tracking-tight mb-2 group-hover:text-emerald-500 transition-colors">Cover Letter AI</h3>
                        <p className="text-sm font-medium text-muted-foreground">Instantly craft the perfect personalized cover letter based on your targeted role, company, and unique skills.</p>
                    </div>

                    <div onClick={() => { setActiveTool('interview'); setStep(1); }} className="cursor-pointer group relative p-8 rounded-[2.5rem] border-2 bg-card border-border hover:border-purple-500/50 hover:-translate-y-1 transition-all shadow-sm hover:shadow-2xl hover:shadow-purple-500/10">
                        <div className="w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-500 flex flex-col items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Target size={28} />
                        </div>
                        <h3 className="text-xl font-black tracking-tight mb-2 group-hover:text-purple-500 transition-colors">Interview Prep</h3>
                        <p className="text-sm font-medium text-muted-foreground">Generate role-specific and tech-stack accurate interview questions and model answers.</p>
                    </div>
                </div>
            </div>
        );
    }

    const toolTitles = {
        'ats': 'ATS Resume Checker',
        'cover-letter': 'Cover Letter Creator',
        'interview': 'Interview Simulator'
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center relative py-10 pb-20">
            <div className="w-full bg-card border-2 border-border p-8 md:p-12 rounded-[2.5rem] shadow-2xl relative">

                {/* Header within box */}
                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-border relative">
                    <button onClick={handleBack} className="p-2 bg-muted/20 hover:bg-muted border border-border rounded-xl transition-colors">
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black font-outfit tracking-tighter">{toolTitles[activeTool]}</h2>
                        <p className="text-xs font-bold text-primary uppercase tracking-widest mt-1">AI Assistant Workflow</p>
                    </div>
                </div>

                {!result && (
                    <div className="flex items-center justify-center gap-3 mb-10">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all duration-300 ${step >= s ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-muted/20 text-muted-foreground'}`}>
                                    {s}
                                </div>
                                {s !== 3 && (
                                    <div className={`w-8 h-1 rounded-full ${step > s ? 'bg-primary' : 'bg-muted/20'}`} />
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Form Wrapper */}
                <div className="min-h-[250px] flex items-center justify-center w-full">
                    {activeTool === 'ats' && renderAtsWizard()}
                    {activeTool === 'cover-letter' && renderClWizard()}
                    {activeTool === 'interview' && renderIqWizard()}
                </div>

                {!result && (
                    <div className="mt-12 flex items-center justify-between pt-8 border-t border-border">
                        {step > 1 ? (
                            <button
                                onClick={() => setStep(step - 1)}
                                className="flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-xs hover:bg-muted/10 transition-colors uppercase tracking-widest text-muted-foreground group"
                            >
                                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
                            </button>
                        ) : <div></div>}

                        <div className="flex items-center gap-4">
                            {step < 3 ? (
                                <button
                                    onClick={() => setStep(step + 1)}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs hover:opacity-90 hover:scale-[1.02] shadow-xl shadow-primary/20 transition-all uppercase tracking-widest group"
                                >
                                    Next <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            ) : (
                                <button
                                    onClick={() => {
                                        if (activeTool === 'ats') handleAtsSubmit();
                                        if (activeTool === 'cover-letter') handleClSubmit();
                                        if (activeTool === 'interview') handleIqSubmit();
                                    }}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs hover:opacity-90 hover:scale-[1.02] shadow-xl shadow-primary/20 transition-all uppercase tracking-widest disabled:opacity-70 disabled:hover:scale-100"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                                    Generate AI Result
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AIAssistant;
