/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Search, 
  AlertTriangle, 
  Info, 
  ExternalLink,
  RefreshCcw,
  Mail,
  Fingerprint,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeEmail, PhishingAnalysis } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PhishingAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!subject && !body) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeEmail(subject, body);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError('Analysis failed. Please check your connection and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setSubject('');
    setBody('');
    setResult(null);
    setError(null);
  };

  const riskColor = useMemo(() => {
    if (!result) return 'text-muted-foreground';
    switch (result.riskLevel) {
      case 'Low': return 'text-green-500';
      case 'Medium': return 'text-yellow-500';
      case 'High': return 'text-orange-500';
      case 'Critical': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  }, [result]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#f0f0f0] font-sans selection:bg-red-500 selection:text-white">
      <div className="fixed inset-0 bg-grid pointer-events-none opacity-20" />
      
      <main className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Header */}
        <header className="flex flex-col items-center mb-12 text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-red-500/10 border border-red-500/50 rounded-2xl flex items-center justify-center mb-6 glow-red"
          >
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 italic serif"
          >
            PHISH<span className="text-red-500">GUARD</span>.AI
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground max-w-md mono text-sm uppercase tracking-widest"
          >
            Neural Phishing Analysis & Threat Detection
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Input Section */}
          <section className="space-y-6">
            <div className="bg-[#151518] border border-[#2a2a2e] rounded-xl p-6 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-4 text-xs font-bold text-muted-foreground uppercase tracking-widest mono">
                <Mail className="w-4 h-4" />
                Input Source
              </div>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="subject" className="block text-[11px] text-muted-foreground uppercase tracking-wider mb-2 font-semibold font-mono italic">
                    Email Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    placeholder="e.g. Action Required: Unusual login attempt"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500/50 transition-colors mono"
                  />
                </div>
                
                <div>
                  <label htmlFor="body" className="block text-[11px] text-muted-foreground uppercase tracking-wider mb-2 font-semibold font-mono italic">
                    Email Content / Header
                  </label>
                  <textarea
                    id="body"
                    rows={12}
                    placeholder="Paste the full email body or raw source here..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500/50 transition-colors resize-none mono"
                  />
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || (!subject && !body)}
                  className={cn(
                    "flex-1 py-4 rounded-lg font-bold text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-2",
                    isAnalyzing || (!subject && !body)
                      ? "bg-[#1c1c21] text-muted-foreground cursor-not-allowed opacity-50"
                      : "bg-red-500 text-white hover:bg-red-600 active:scale-[0.98] glow-red"
                  )}
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCcw className="w-4 h-4 animate-spin" />
                      Analyzing Vectors...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Run Analysis
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleReset}
                  className="px-6 py-4 rounded-lg border border-[#2a2a2e] hover:bg-[#1c1c21] transition-colors"
                  title="Reset fields"
                >
                  <RefreshCcw className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              
              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-500 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </div>
            
            <div className="bg-[#151518]/50 border border-[#2a2a2e] border-dashed rounded-xl p-4 flex items-start gap-4">
              <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground leading-relaxed">
                <p className="font-bold text-[#f0f0f0] mb-1">PRO TIP</p>
                Analysing the full headers (Received, From, Return-Path) improves detection accuracy of spoofing and malicious relays.
              </div>
            </div>
          </section>

          {/* Result Section */}
          <section className="min-h-[500px]">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {/* Score Card */}
                  <div className="bg-[#151518] border border-[#2a2a2e] rounded-xl overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#1c1c21]">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.score}%` }}
                        className={cn(
                          "h-full transition-all duration-1000",
                          result.score > 70 ? "bg-red-500 shadow-[0_0_10px_#ef4444]" : 
                          result.score > 40 ? "bg-orange-500" : "bg-green-500"
                        )}
                      />
                    </div>
                    
                    <div className="p-8">
                      <div className="flex justify-between items-end mb-6">
                        <div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mono font-bold mb-2">Threat Vector Score</div>
                          <div className={cn("text-6xl font-bold tracking-tighter mono", riskColor)}>
                            {result.score}<span className="text-2xl opacity-50">%</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mono font-bold mb-2">Classification</div>
                          <div className={cn("text-2xl font-bold uppercase tracking-widest", riskColor)}>
                            {result.riskLevel} Risk
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-[#0a0a0b] rounded-lg border border-[#2a2a2e] relative group">
                        <Activity className="absolute right-4 top-4 w-4 h-4 text-muted-foreground opacity-20" />
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-2 mono">AI Verdict</div>
                        <p className="text-sm leading-relaxed italic text-white/90">
                          "{result.verdict}"
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Indicators */}
                  <div className="space-y-3">
                    <h3 className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black italic px-2">Detected Flags</h3>
                    {result.indicators.map((indicator, idx) => (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={idx}
                        className="bg-[#151518] border-l-2 border-[#2a2a2e] hover:border-red-500/50 p-4 rounded-r-xl group transition-all"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <div className="text-xs font-bold uppercase tracking-widest text-[#f0f0f0] group-hover:text-red-400 transition-colors">
                            {indicator.type}
                          </div>
                          <div className={cn(
                            "text-[9px] uppercase px-2 py-0.5 rounded border mono",
                            indicator.severity === 'High' ? "border-red-500/50 text-red-500" :
                            indicator.severity === 'Medium' ? "border-orange-500/50 text-orange-500" :
                            "border-green-500/50 text-green-500"
                          )}>
                            {indicator.severity}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {indicator.description}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Recommendations */}
                  <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <ShieldCheck className="w-5 h-5 text-red-500" />
                      <h3 className="text-sm font-bold uppercase tracking-widest italic">Mitigation Steps</h3>
                    </div>
                    <ul className="space-y-3">
                      {result.recommendations.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-xs text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500/50 mt-1 shrink-0" />
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 border border-[#2a2a2e] border-dashed rounded-2xl text-center space-y-6">
                  <div className="w-20 h-20 bg-[#1c1c21] rounded-full flex items-center justify-center relative">
                    <Fingerprint className="w-10 h-10 text-muted-foreground/30" />
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.1, 0.3, 0.1]
                      }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="absolute inset-0 bg-red-500 rounded-full blur-2xl -z-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold tracking-tight">Security Audit Pending</h3>
                    <p className="text-sm text-muted-foreground max-w-[280px] mono uppercase">
                      Paste email contents and start analysis to generate threat reports.
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-[#2a2a2e] flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest mono">PhishGuard v1.0.4-LTS</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest mono border border-[#2a2a2e] px-2 py-0.5 rounded">Secure Node</span>
          </div>
          
          <div className="flex gap-6">
            <a href="#" className="text-[10px] text-muted-foreground hover:text-white uppercase tracking-widest mono transition-colors flex items-center gap-1">
              Documentation <ExternalLink className="w-3 h-3" />
            </a>
            <a href="#" className="text-[10px] text-muted-foreground hover:text-white uppercase tracking-widest mono transition-colors flex items-center gap-1">
              Threat Map <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}

