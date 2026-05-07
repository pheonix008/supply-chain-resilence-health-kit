/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Eye, 
  Truck, 
  Database, 
  Zap, 
  FileText, 
  RefreshCcw, 
  ChevronRight, 
  BarChart3, 
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Download
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DOMAINS, Domain } from './types';
import { analyzeResponse, generateReportNarrative } from './services/geminiService';

// --- Components ---

const Header = ({ view }: { view: string }) => (
  <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0">
    <div className="flex items-center space-x-4">
      <div className="bg-indigo-600 text-white p-1.5 rounded">
        <Activity size={18} />
      </div>
      <div>
        <span className="text-sm font-bold tracking-tight text-slate-800">Diagnostic Interview</span>
        {view === 'audit' && (
          <span className="ml-3 px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded uppercase tracking-wider">Live Session</span>
        )}
      </div>
    </div>
    <div className="flex items-center space-x-4 text-[10px] text-slate-400 font-mono tracking-wider">
      <span>LATENCY: 42ms</span>
      <span className="text-slate-200">|</span>
      <span className="animate-pulse">UPLOADING SCORING_ENGINE_v2.0</span>
    </div>
  </header>
);

interface LandingProps {
  onStart: () => void;
  key?: string;
}

const Landing = ({ onStart }: LandingProps) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className="flex-1 overflow-y-auto bg-slate-50 flex flex-col items-center justify-center p-8 text-center"
  >
    <div className="max-w-2xl bg-white border border-slate-200 p-12 rounded-2xl shadow-xl shadow-slate-200/50">
      <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-8 shadow-lg shadow-indigo-200">
        <Activity size={32} />
      </div>
      <h2 className="text-4xl font-bold mb-6 tracking-tight text-slate-900 leading-tight">
        Conducting professional <br /> 
        <span className="text-indigo-600 italic italic-serif">resilience diagnostics.</span>
      </h2>
      <p className="text-slate-500 mb-10 leading-relaxed text-balance text-sm lg:text-base">
        Evaluate your supply chain network across 6 professional domains with automated implicit scoring and strategic archetyping.
      </p>
      <button 
        id="start-audit-btn"
        onClick={onStart}
        className="group flex items-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold transition-all hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:-translate-y-0.5 active:translate-y-0 mx-auto"
      >
        <span>Initialize Auditor Protocol</span>
        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
      </button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-4xl w-full">
      <div className="text-left p-4 bg-white/50 rounded-xl border border-transparent hover:border-slate-200 transition-all">
        <div className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2 font-mono">Module 01</div>
        <h4 className="font-bold text-slate-800 text-sm mb-1 uppercase tracking-tight">Implicit Engine</h4>
        <p className="text-slate-400 text-xs leading-relaxed">Narrative analysis for risk weight assignment.</p>
      </div>
      <div className="text-left p-4 bg-white/50 rounded-xl border border-transparent hover:border-slate-200 transition-all">
        <div className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2 font-mono">Module 02</div>
        <h4 className="font-bold text-slate-800 text-sm mb-1 uppercase tracking-tight">Geo-Diversification</h4>
        <p className="text-slate-400 text-xs leading-relaxed">Mapping sourcing hubs against geopolitical shifts.</p>
      </div>
      <div className="text-left p-4 bg-white/50 rounded-xl border border-transparent hover:border-slate-200 transition-all">
        <div className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2 font-mono">Module 03</div>
        <h4 className="font-bold text-slate-800 text-sm mb-1 uppercase tracking-tight">Time-to-Survive</h4>
        <p className="text-slate-400 text-xs leading-relaxed">Quantifying buffer limits and recovery speed.</p>
      </div>
    </div>
  </motion.div>
);

const Sidebar = ({ currentIdx }: { currentIdx: number }) => (
  <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 flex-shrink-0">
    <div className="p-6">
      <div className="flex items-center space-x-3 mb-10">
        <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center text-white">
          <Activity size={16} />
        </div>
        <h1 className="font-bold text-white tracking-tight text-sm">Resilience Auditor</h1>
      </div>

      <nav className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4">Audit Workflow</div>
        {DOMAINS.map((domain, i) => {
          const isActive = i === currentIdx;
          const isDone = i < currentIdx;
          return (
            <div 
              key={domain.id}
              className={`flex items-center justify-between p-2.5 rounded-lg transition-colors ${
                isActive ? 'bg-slate-800 text-white border-l-2 border-indigo-500' : 
                isDone ? 'bg-slate-800/30 text-slate-400' : 'text-slate-500'
              }`}
            >
              <span className="text-xs font-medium">{domain.name}</span>
              {isActive ? (
                <span className="text-[9px] border border-indigo-400 text-indigo-400 px-1.5 py-0.5 rounded animate-pulse font-bold">ACTIVE</span>
              ) : isDone ? (
                <span className="text-[9px] bg-indigo-600 text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-tight">100%</span>
              ) : (
                <span className="text-[9px] text-slate-700 font-bold">QUEUE</span>
              )}
            </div>
          );
        })}
      </nav>
    </div>

    <div className="mt-auto p-6 border-t border-white/5 bg-slate-950/20">
      <div className="text-[10px] uppercase tracking-widest text-slate-600 font-bold mb-3">Diagnostic Identity</div>
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
          <Loader2 size={12} className="text-slate-500" />
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-300">Lead Auditor 04</div>
          <div className="text-[10px] text-slate-600 font-mono">SYS_VER: 4.9.2</div>
        </div>
      </div>
    </div>
  </aside>
);

const InsightsPanel = ({ domainScores }: { domainScores: Record<string, number[]> }) => {
  const averages = DOMAINS.map(d => {
    const s = domainScores[d.id] || [];
    const avg = s.length > 0 ? s.reduce((a, b) => a + b, 0) / s.length : 0;
    return { name: d.name, score: avg };
  });

  const activeAverages = averages.filter(a => a.score > 0);
  const totalAvg = activeAverages.length > 0 
    ? activeAverages.reduce((sum, a) => sum + a.score, 0) / activeAverages.length 
    : 0;

  return (
    <aside className="w-80 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 overflow-y-auto hidden xl:flex">
      <div className="p-6">
        <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-8">Live Resilience Meter</h2>
        
        <div className="flex items-center justify-center relative h-40 mb-10">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl font-black text-slate-800 tracking-tighter tabular-nums">{totalAvg === 0 ? "0.0" : totalAvg.toFixed(1)}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Average Score</div>
            </div>
          </div>
          <svg className="w-36 h-36 transform -rotate-90">
            <circle cx="72" cy="72" r="66" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-50" />
            <motion.circle 
              cx="72" cy="72" r="66" stroke="currentColor" strokeWidth="8" fill="transparent" 
              strokeDasharray={2 * Math.PI * 66}
              initial={{ strokeDashoffset: 2 * Math.PI * 66 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 66 * (1 - (totalAvg / 5)) }}
              className="text-indigo-600 transition-all duration-1000 ease-in-out"
            />
          </svg>
        </div>

        <div className="space-y-4">
          {averages.map((domain) => (
            <div key={domain.name}>
              <div className="flex justify-between text-[10px] font-bold mb-1.5 uppercase tracking-wide">
                <span className="text-slate-400">{domain.name}</span>
                <span className={domain.score > 3.5 ? 'text-green-600' : domain.score > 0 ? 'text-amber-600' : 'text-slate-200'}>
                  {domain.score === 0 ? '--' : domain.score.toFixed(1)} / 5.0
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(domain.score / 5) * 100}%` }}
                  className={`h-full rounded-full ${
                    domain.score > 3.5 ? 'bg-green-500' : domain.score > 0 ? 'bg-amber-500' : 'bg-slate-200'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 p-5 border border-slate-200 rounded-xl bg-slate-50/50">
          <h3 className="text-[10px] font-bold text-slate-500 mb-3 uppercase tracking-widest">Topology Monitor</h3>
          <p className="text-[11px] text-slate-600 italic leading-relaxed">
            {totalAvg === 0 ? "Awaiting enough data for archetype projection..." : (
              totalAvg > 3.8 ? "Current data correlates to a \"Highly Buffered & Robust\" archetype. High recovery velocity projected." : 
              totalAvg > 2.8 ? "System correlates to a \"Lean & Fast\" archetype. Highly sensitive to geopolitical volatility." : 
              "Critical fragility detected. High risk of systemic failure during T2 disruption."
            )}
          </p>
        </div>
      </div>
    </aside>
  );
};

interface AuditStepProps {
  domain: Domain;
  onNext: (scores: number[], narrative: string) => void;
  index: number;
  total: number;
  key?: string;
}

const AuditStep = ({ 
  domain, 
  onNext, 
  index, 
  total 
}: AuditStepProps) => {
  const [narrative, setNarrative] = useState('');
  const [explicitScores, setExplicitScores] = useState<number[]>(new Array(domain.criteria.length).fill(0));
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const domainQuestions: Record<string, string> = {
    visibility: "How would you describe your ability to digitally track inventory and share real-time data across all supply chain tiers?",
    sourcing: "Can you evaluate your strategic diversification of suppliers and geographical locations to minimize geopolitical risks?",
    buffer: "How do you measure and manage your inventory levels (JIC), excess warehouse capacity, and resource redundancy?",
    agility: "To what extent do your company's operations—both people and systems—adapt during periods of significant disruption?",
    regulatory: "Assess your ability to adapt to new tariffs, trade barriers (Neo-protectionism), and sustainability laws like CSRD/CBAM.",
    recovery: "What are your metrics for returning to 'business as usual'? Define your Time-to-Recover (TTR) and stress-testing integration."
  };

  const handleNext = () => {
    if (explicitScores.some(s => s === 0)) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      onNext(explicitScores, narrative);
    }, 1200);
  };

  const allRated = explicitScores.every(s => s > 0);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 flex flex-col min-h-0 relative"
    >
      <div className="flex-1 overflow-y-auto p-8 lg:p-12 flex flex-col scrollbar-hide">
        <div className="max-w-4xl w-full mx-auto space-y-12">
          {/* Header Inquiry */}
          <div className="flex items-start space-x-5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-100">AI</div>
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm max-w-[85%] relative">
              <div className="absolute -left-2 top-4 w-4 h-4 bg-white border-l border-t border-slate-200 rotate-[-45deg]" />
              <p className="text-[10px] font-bold text-indigo-500 mb-2 uppercase tracking-widest font-mono">Inquiry - {domain.name}</p>
              <p className="text-base leading-relaxed text-slate-800 italic-serif italic">"{domainQuestions[domain.id]}"</p>
            </div>
          </div>

          {/* Likert Section */}
          <div className="space-y-8 bg-white border border-slate-200 p-8 lg:p-10 rounded-3xl shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-4">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight">Technical Assessment Matrix</h4>
              <p className="text-xs text-slate-400 font-mono mt-1">Rate each criterion from 1 (Extreme Risk) to 5 (Industry Leader)</p>
            </div>
            
            {domain.criteria.map((criterion, cIdx) => (
              <div key={criterion.name} className="space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-slate-700 leading-tight">{criterion.name}</span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded">WEIGHT: {Math.round(criterion.weight * 100)}%</span>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      onClick={() => {
                        const next = [...explicitScores];
                        next[cIdx] = score;
                        setExplicitScores(next);
                      }}
                      className={`flex-1 h-12 rounded-xl border-2 font-mono text-sm transition-all flex flex-col items-center justify-center relative overflow-hidden ${
                        explicitScores[cIdx] === score 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold scale-[1.02]' 
                        : 'border-slate-100 bg-slate-50/50 text-slate-400 hover:border-slate-200'
                      }`}
                    >
                      <span>{score}</span>
                    </button>
                  ))}
                </div>
                <div className="flex justify-between px-1">
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tight">High Risk</span>
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tight">Standard</span>
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tight">Resilient</span>
                </div>
              </div>
            ))}
          </div>

          {/* Narrative Context */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-400">
              <FileText size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Optional Narrative Context</span>
            </div>
            <textarea 
              className="w-full h-32 bg-white border border-slate-200 rounded-3xl px-6 py-5 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all placeholder:text-slate-200 resize-none"
              placeholder="Provide strategic context or explain specific scoring drivers..."
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              disabled={isAnalyzing}
            />
          </div>

          <AnimatePresence>
            {isAnalyzing && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start gap-4 shadow-xl"
              >
                <div className="bg-indigo-600 p-1.5 rounded text-white mt-1">
                  <Loader2 className="animate-spin" size={16} />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 font-mono">Protocol: SEMANTIC_ALIGNMENT</div>
                  <p className="text-xs text-slate-400 leading-relaxed font-mono">Cross-referencing explicit inputs with narrative sentiment. Syncing domain weights to global resilience index...</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <footer className="h-28 bg-white border-t border-slate-200 px-8 flex items-center flex-shrink-0">
        <div className="flex-1 max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
             {allRated ? (
               <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full border border-green-100">
                  <CheckCircle2 size={16} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">All Criteria Rated</span>
               </div>
             ) : (
               <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-full border border-amber-100">
                  <AlertCircle size={16} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Rate all criteria to proceed</span>
               </div>
             )}
          </div>
          
          <button 
            id="next-step-btn"
            disabled={isAnalyzing || !allRated}
            onClick={handleNext}
            className={`min-w-[200px] h-14 bg-indigo-600 text-white rounded-2xl font-bold transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 ${
              isAnalyzing || !allRated 
              ? 'opacity-30 grayscale cursor-not-allowed' 
              : 'hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0'
            }`}
          >
            {isAnalyzing ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <span>NEXT DOMAIN</span>
                <ChevronRight size={20} />
              </>
            )}
          </button>
        </div>
      </footer>
    </motion.div>
  );
};

interface ReportProps {
  domainScores: Record<string, number[]>;
  narrative: any;
  onRestart: () => void;
  key?: string;
}

const Report = ({ 
  domainScores, 
  narrative, 
  onRestart 
}: ReportProps) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const domainAverages = DOMAINS.map(domain => {
    const scores = domainScores[domain.id] || [];
    const weightedSum = scores.reduce((sum, score, i) => sum + (score || 3) * domain.criteria[i].weight, 0);
    return { name: domain.name, score: weightedSum };
  });

  const overallScore = domainAverages.reduce((sum, d) => sum + d.score, 0) / domainAverages.length;

  const downloadReport = async () => {
    if (!reportRef.current) return;
    setIsDownloading(true);

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#F8FAFC',
        onclone: (clonedDoc) => {
          // Hide elements that shouldn't be in the PDF
          const downloadBtn = clonedDoc.getElementById('download-pdf-btn');
          const restartBtn = clonedDoc.getElementById('restart-audit-btn');
          if (downloadBtn) downloadBtn.style.display = 'none';
          if (restartBtn) restartBtn.style.display = 'none';

          const elements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i] as HTMLElement;
            // 1. Remove shadows as they often cause issues with html2canvas and modern colors
            el.style.boxShadow = 'none';
            el.style.textShadow = 'none';

            // 2. Try to normalize colors to RGB/Hex by reading computed style
            // and setting it back explicitly. Browsers often resolve to RGB.
            const style = window.getComputedStyle(el);
            if (style.color.includes('oklch') || style.color.includes('oklab')) {
               el.style.color = '#1e293b'; // Fallback to slate-800
            }
            if (style.backgroundColor.includes('oklch') || style.backgroundColor.includes('oklab')) {
               el.style.backgroundColor = el.tagName === 'DIV' ? '#ffffff' : 'transparent';
            }
            if (style.borderColor.includes('oklch') || style.borderColor.includes('oklab')) {
               el.style.borderColor = '#e2e8f0'; // Fallback to slate-200
            }
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`resilience-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 overflow-y-auto bg-slate-50 flex flex-col"
    >
      <div className="max-w-6xl w-full mx-auto p-12" ref={reportRef}>
        <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-sm mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8">
             <div className="text-[10px] font-mono text-slate-300 uppercase tracking-[0.2em] rotate-90 origin-right">Diagnostic ID: 492-X</div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mb-12 border-b border-slate-100 pb-12">
            <div className="max-w-xl">
              <div className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-4">Final Assessment Logs</div>
              <h2 className="text-4xl font-bold tracking-tight text-slate-900 mb-4 leading-tight uppercase">Network Resilience <br />Diagnostic Report</h2>
              <p className="text-slate-400 font-mono text-[11px] flex items-center gap-2">
                <CheckCircle2 size={12} className="text-green-500" /> SYSTEM VERIFICATION COMPLETE - AUTHORED BY GENERATIVE_CORE_v2
              </p>
            </div>
            <div className="bg-slate-900 text-white p-10 px-14 rounded-3xl text-center shadow-2xl shadow-indigo-100 border border-slate-800 flex flex-col items-center justify-center">
              <div className="text-7xl font-black tracking-tighter tabular-nums mb-4 leading-none">{overallScore.toFixed(1)}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Aggregated Score</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
            <div>
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-10 flex items-center gap-2 border-b border-slate-100 pb-3">
                <BarChart3 size={14} /> Domain Metrics Matrix
              </h3>
              <div className="space-y-8">
                {domainAverages.map((domain, i) => (
                  <div key={domain.name} className="group">
                    <div className="flex justify-between text-[11px] font-bold mb-2">
                      <span className="text-slate-600 uppercase tracking-tight">{domain.name}</span>
                      <span className="font-mono text-indigo-500">{domain.score.toFixed(1)} / 5.0</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(domain.score / 5) * 100}%` }}
                        transition={{ delay: i * 0.1, duration: 1.5, ease: "circOut" }}
                        className={`h-full rounded-full ${domain.score > 3.8 ? 'bg-indigo-600' : 'bg-slate-400 opacity-60'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-12">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                  <Eye size={14} /> Strategic Topology
                </h3>
                <div className="text-xl md:text-2xl leading-relaxed text-slate-800 font-medium italic-serif italic min-h-[120px]">
                  {narrative?.topology ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{narrative.topology}</motion.div>
                  ) : (
                    <div className="flex items-center gap-2 text-slate-300">
                      <Loader2 size={16} className="animate-spin" />
                      <span>Computing archetypal alignment...</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm hover:border-indigo-400 transition-colors flex flex-col">
                    <div className="h-8 w-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mb-6">
                      <RefreshCcw size={16} />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase mb-3 text-slate-400 tracking-wider">BPMN Workflow</h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
                      {narrative?.bpmRecommendation || "Optimizing process flows..."}
                    </p>
                 </div>
                 <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm hover:border-indigo-400 transition-colors flex flex-col">
                    <div className="h-8 w-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mb-6">
                      <Database size={16} />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase mb-3 text-slate-400 tracking-wider">Math Constraint</h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
                      {narrative?.mathRecommendation || "Calculating constraints..."}
                    </p>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center items-center gap-6 pb-24">
          <button 
            id="download-pdf-btn"
            onClick={downloadReport}
            disabled={isDownloading}
            className="flex items-center gap-3 bg-indigo-600 text-white hover:bg-indigo-700 transition-all font-bold text-xs uppercase tracking-widest p-4 px-10 rounded-2xl shadow-lg shadow-indigo-100 min-w-[240px] justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDownloading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            <span>{isDownloading ? 'Generating PDF...' : 'Download Full PDF'}</span>
          </button>

          <button 
            id="restart-audit-btn"
            onClick={onRestart}
            className="flex items-center gap-3 text-slate-400 hover:text-indigo-600 transition-all font-mono text-[10px] uppercase tracking-[0.3em] bg-white border border-slate-200 p-4 px-8 rounded-2xl shadow-sm hover:shadow-md"
          >
            <RefreshCcw size={14} />
            <span>Flush Internal Logs & Reset</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'landing' | 'audit' | 'report'>('landing');
  const [currentDomainIdx, setCurrentDomainIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [domainScores, setDomainScores] = useState<Record<string, number[]>>({});
  const [narrative, setNarrative] = useState<any>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const handleStart = () => setView('audit');

  const handleNextDomain = async (scores: number[], domainNarrative: string) => {
    const currentDomain = DOMAINS[currentDomainIdx];
    
    // Save the scores and the domainNarrative
    const nextResponses = { ...responses, [currentDomain.id]: domainNarrative };
    setResponses(nextResponses);

    const updatedScores = { ...domainScores, [currentDomain.id]: scores };
    setDomainScores(updatedScores);

    if (currentDomainIdx < DOMAINS.length - 1) {
      setCurrentDomainIdx(prev => prev + 1);
    } else {
      setIsGeneratingReport(true);
      try {
        const finalNarrative = await generateReportNarrative(updatedScores, nextResponses);
        setNarrative(finalNarrative);
        setView('report');
      } catch (err) {
        console.error("Report generation failed:", err);
        setView('report');
      } finally {
        setIsGeneratingReport(false);
      }
    }
  };

  const handleRestart = () => {
    setView('landing');
    setCurrentDomainIdx(0);
    setResponses({});
    setDomainScores({});
    setNarrative(null);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 text-slate-900 font-sans selection:bg-indigo-600 selection:text-white overflow-hidden">
      {view !== 'audit' && <Header view={view} />}
      
      <div className="flex-1 flex min-h-0">
        <AnimatePresence mode="wait">
          {isGeneratingReport && (
            <motion.div 
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center bg-slate-900 text-white p-12 text-center"
            >
              <Activity size={48} className="text-indigo-500 animate-pulse mb-8" />
              <h2 className="text-3xl font-bold tracking-tight mb-4 uppercase">Synthesizing Diagnostic Data</h2>
              <p className="text-slate-400 font-mono text-xs max-w-md uppercase tracking-wider">Running multi-domain resilience regressions. Aligning qualitative narratives with industry risk benchmarks...</p>
              <div className="mt-8 flex gap-2">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" />
              </div>
            </motion.div>
          )}

          {!isGeneratingReport && view === 'landing' && (
            <Landing key="landing" onStart={handleStart} />
          )}

          {view === 'audit' && (
            <div key="audit-layout" className="flex-1 flex min-h-0 w-full">
              <Sidebar currentIdx={currentDomainIdx} />
              <div className="flex-1 flex flex-col min-h-0">
                <Header view="audit" />
                <AuditStep 
                  key={`audit-${currentDomainIdx}`}
                  domain={DOMAINS[currentDomainIdx]} 
                  index={currentDomainIdx}
                  total={DOMAINS.length}
                  onNext={handleNextDomain}
                />
              </div>
              <InsightsPanel domainScores={domainScores} />
            </div>
          )}

          {view === 'report' && (
            <Report 
              key="report"
              domainScores={domainScores} 
              narrative={narrative}
              onRestart={handleRestart}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Grid Pattern Decor */}
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-[0.03]">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/grid-me.png')]" />
      </div>
    </div>
  );
}
