/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  ShieldQuestion, 
  Upload, 
  FileText, 
  AlertTriangle, 
  Info, 
  X,
  FileCode,
  FileWarning,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types & Constants ---

type RiskLevel = 'Safe' | 'Suspicious' | 'High Risk';

interface DetectionResult {
  id: string;
  fileName: string;
  fileSize: number;
  extension: string;
  riskLevel: RiskLevel;
  riskScore: number;
  threats: string[];
  recommendation: string;
  timestamp: number;
}

const DANGEROUS_EXTENSIONS = ['.exe', '.bat', '.js', '.vbs', '.sh', '.cmd', '.msi', '.scr', '.pif', '.com'];
const SUSPICIOUS_KEYWORDS = [
  'powershell', 'cmd.exe', 'eval(', 'base64', '<script', 'exec(', 
  'system(', 'shell_exec', 'XMLHttpRequest', 'fetch(', 'fs.', 'child_process',
  'process.env', 'os.system', 'subprocess', 'socket'
];

// --- Helper Functions ---

const getRiskColor = (level: RiskLevel) => {
  switch (level) {
    case 'Safe': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    case 'Suspicious': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    case 'High Risk': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  }
};

const getRiskIcon = (level: RiskLevel) => {
  switch (level) {
    case 'Safe': return <ShieldCheck className="w-5 h-5" />;
    case 'Suspicious': return <ShieldQuestion className="w-5 h-5" />;
    case 'High Risk': return <ShieldAlert className="w-5 h-5" />;
  }
};

export default function App() {
  const [results, setResults] = useState<DetectionResult[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeFile = async (file: File) => {
    setIsAnalyzing(true);
    
    // 1. Basic File Info
    const fileName = file.name;
    const extension = fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
    let riskScore = 0;
    const threats: string[] = [];

    // 2. Extension Analysis
    // Check for dangerous extensions
    if (DANGEROUS_EXTENSIONS.includes(`.${extension}`)) {
      riskScore += 50;
      threats.push(`Dangerous file extension detected: .${extension}`);
    }

    // Check for double extensions (e.g., file.pdf.exe)
    const parts = fileName.split('.');
    if (parts.length > 2) {
      riskScore += 40;
      threats.push('Double file extension detected (common masking technique)');
    }

    // 3. Content Analysis (for text-based or small files)
    // We only read the first 50KB to avoid performance issues
    if (file.size < 1024 * 1024 * 5) { // Only scan files < 5MB
      try {
        const text = await file.slice(0, 50000).text();
        const foundKeywords = SUSPICIOUS_KEYWORDS.filter(keyword => 
          text.toLowerCase().includes(keyword.toLowerCase())
        );

        if (foundKeywords.length > 0) {
          riskScore += Math.min(foundKeywords.length * 15, 60);
          threats.push(`Suspicious code patterns/keywords found: ${foundKeywords.slice(0, 3).join(', ')}${foundKeywords.length > 3 ? '...' : ''}`);
        }
      } catch (e) {
        // If file is binary, text conversion might fail or be messy, which is expected
        console.log("Binary file or encoding issue, skipping deep content scan.");
      }
    }

    // 4. Determine Risk Level
    let riskLevel: RiskLevel = 'Safe';
    let recommendation = 'This file appears to be safe for general use.';

    if (riskScore >= 70) {
      riskLevel = 'High Risk';
      recommendation = 'DO NOT OPEN. This file contains multiple high-risk indicators. Delete it immediately or run in a strictly isolated sandbox environment.';
    } else if (riskScore > 20) {
      riskLevel = 'Suspicious';
      recommendation = 'Exercise caution. This file has some suspicious characteristics. Verify the source before opening.';
    }

    const newResult: DetectionResult = {
      id: Math.random().toString(36).substring(7),
      fileName,
      fileSize: file.size,
      extension: `.${extension}`,
      riskLevel,
      riskScore,
      threats,
      recommendation,
      timestamp: Date.now()
    };

    setResults(prev => [newResult, ...prev]);
    setIsAnalyzing(false);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    files.forEach(analyzeFile);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      files.forEach(analyzeFile);
    }
  };

  const removeResult = (id: string) => {
    setResults(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-[#0A0A0B]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h1 className="font-bold tracking-tight text-lg">Suspicious File Detector</h1>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold">Security Analysis Tool</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-zinc-400">
            <span className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              System Active
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Hero / Upload Section */}
        <section className="mb-12">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3 tracking-tight">AI-Assisted Malware Identification</h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-sm leading-relaxed">
              Analyze files locally using rule-based pattern detection. Our engine scans for dangerous extensions, 
              double-masking techniques, and suspicious code signatures.
            </p>
          </div>

          <div 
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`
              relative group cursor-pointer
              border-2 border-dashed rounded-2xl p-12
              transition-all duration-300 ease-out
              flex flex-col items-center justify-center text-center
              ${isDragging 
                ? 'border-emerald-500 bg-emerald-500/5 scale-[1.01]' 
                : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/30 hover:bg-zinc-900/50'}
            `}
          >
            <input 
              type="file" 
              multiple 
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            
            <div className={`
              w-16 h-16 rounded-full flex items-center justify-center mb-6
              transition-transform duration-500 group-hover:scale-110
              ${isDragging ? 'bg-emerald-500 text-white' : 'bg-zinc-800 text-zinc-400'}
            `}>
              {isAnalyzing ? (
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-8 h-8" />
              )}
            </div>
            
            <h3 className="text-lg font-semibold mb-2">
              {isDragging ? 'Drop to scan' : 'Upload files for analysis'}
            </h3>
            <p className="text-zinc-500 text-sm mb-6">
              Drag and drop or click to browse<br/>
              <span className="text-xs opacity-50 mt-1 block">Supports .exe, .zip, .pdf, .js, .txt and more</span>
            </p>
            
            <div className="flex gap-4 text-[10px] uppercase tracking-widest font-bold text-zinc-600">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Local Scan</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Privacy Focused</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> No Cloud Upload</span>
            </div>
          </div>
        </section>

        {/* Results Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2">
              Analysis Results
              <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-[10px] text-zinc-400">
                {results.length}
              </span>
            </h3>
            {results.length > 0 && (
              <button 
                onClick={() => setResults([])}
                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {results.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-20 text-center border border-zinc-800/50 rounded-2xl bg-zinc-900/20"
                >
                  <FileText className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                  <p className="text-zinc-500 text-sm">No files analyzed yet. Upload a file to begin.</p>
                </motion.div>
              ) : (
                results.map((result) => (
                  <motion.div
                    key={result.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group relative border border-zinc-800 bg-zinc-900/40 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all"
                  >
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                        <div className="flex items-start gap-4">
                          <div className={`
                            w-12 h-12 rounded-xl flex items-center justify-center shrink-0
                            ${result.riskLevel === 'High Risk' ? 'bg-rose-500/10 text-rose-500' : 
                              result.riskLevel === 'Suspicious' ? 'bg-amber-500/10 text-amber-500' : 
                              'bg-emerald-500/10 text-emerald-500'}
                          `}>
                            {result.extension === '.exe' || result.extension === '.js' ? <FileCode className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                          </div>
                          
                          <div>
                            <h4 className="font-bold text-zinc-100 truncate max-w-[200px] md:max-w-md" title={result.fileName}>
                              {result.fileName}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                              <span>{(result.fileSize / 1024).toFixed(1)} KB</span>
                              <span className="w-1 h-1 rounded-full bg-zinc-700" />
                              <span>{result.extension.toUpperCase()}</span>
                              <span className="w-1 h-1 rounded-full bg-zinc-700" />
                              <span>{new Date(result.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Risk Score</div>
                            <div className={`text-2xl font-black ${result.riskScore > 60 ? 'text-rose-500' : result.riskScore > 20 ? 'text-amber-500' : 'text-emerald-500'}`}>
                              {result.riskScore}<span className="text-sm opacity-50">/100</span>
                            </div>
                          </div>
                          
                          <div className={`
                            px-4 py-2 rounded-xl border flex items-center gap-2 font-bold text-sm
                            ${getRiskColor(result.riskLevel)}
                          `}>
                            {getRiskIcon(result.riskLevel)}
                            {result.riskLevel}
                          </div>

                          <button 
                            onClick={() => removeResult(result.id)}
                            className="p-2 text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 rounded-lg transition-all"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      {/* Details Accordion-like area */}
                      <div className="mt-6 pt-6 border-t border-zinc-800/50 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h5 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-3 h-3" /> Detected Indicators
                          </h5>
                          {result.threats.length > 0 ? (
                            <ul className="space-y-2">
                              {result.threats.map((threat, i) => (
                                <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                                  <div className="w-1 h-1 rounded-full bg-rose-500 mt-2 shrink-0" />
                                  {threat}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm text-emerald-500/80 italic flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4" /> No suspicious indicators found.
                            </p>
                          )}
                        </div>

                        <div className="bg-zinc-800/30 rounded-xl p-4 border border-zinc-800/50">
                          <h5 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-2 flex items-center gap-2">
                            <Info className="w-3 h-3" /> Security Recommendation
                          </h5>
                          <p className="text-sm text-zinc-300 leading-relaxed">
                            {result.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Educational Footer */}
        <footer className="mt-20 pt-12 border-t border-zinc-800/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
            <div>
              <h4 className="font-bold text-zinc-300 mb-4 flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-emerald-500" /> How it works
              </h4>
              <p className="text-zinc-500 leading-relaxed">
                This tool uses static analysis to identify potential threats. It examines file metadata (name, extension) 
                and scans the first 50KB of content for known malicious patterns and dangerous system calls.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-zinc-300 mb-4 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-emerald-500" /> Detection Rules
              </h4>
              <ul className="text-zinc-500 space-y-1 list-disc list-inside">
                <li>Double extension masking</li>
                <li>Executable script signatures</li>
                <li>Obfuscated base64 strings</li>
                <li>System command execution</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-zinc-300 mb-4 flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-500" /> Internship Project
              </h4>
              <p className="text-zinc-500 leading-relaxed">
                Designed as a beginner-friendly cybersecurity project. It demonstrates basic malware analysis 
                concepts: Static Analysis, Heuristics, and Risk Scoring.
              </p>
            </div>
          </div>
          <div className="mt-12 text-center text-[10px] text-zinc-600 uppercase tracking-[0.2em] font-bold">
            &copy; 2026 CyberGuard Systems • Local Analysis Only
          </div>
        </footer>
      </main>
    </div>
  );
}
