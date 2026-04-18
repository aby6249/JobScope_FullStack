import React from 'react';
import { Briefcase } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-slate-950 border-t-4 border-primary py-20 px-4 text-white">
            <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="bg-primary p-2 rounded-lg">
                            <Briefcase className="text-white" size={20} />
                        </div>
                        <span className="text-2xl font-black font-outfit tracking-tighter text-white">JobScope</span>
                    </div>
                    <p className="text-slate-400 max-w-sm mb-8">
                        Empowering professionals worldwide to find meaning in their work and growth in their careers.
                    </p>
                </div>
                <div>
                    <h4 className="font-bold mb-6 text-white uppercase tracking-widest text-xs opacity-50">Explore</h4>
                    <ul className="space-y-4 text-sm list-none">
                        <li><a href="#" className="hover:text-primary transition-colors text-slate-400 no-underline">Platforms</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors text-slate-400 no-underline">Resume Tools</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors text-slate-400 no-underline">Community</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold mb-6 text-white uppercase tracking-widest text-xs opacity-50">Support</h4>
                    <ul className="space-y-4 text-sm list-none">
                        <li><a href="#" className="hover:text-primary transition-colors text-slate-400 no-underline">Help Center</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors text-slate-400 no-underline">Privacy Policy</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors text-slate-400 no-underline">Contact Us</a></li>
                    </ul>
                </div>
            </div>
            <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-slate-800/50 text-center text-xs text-slate-500">
                &copy; {new Date().getFullYear()} JobScope. All rights reserved.
            </div>
        </footer>
    );
};

export default Footer;
