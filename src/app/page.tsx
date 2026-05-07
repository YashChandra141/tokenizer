"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MODELS, calculateCost, ModelPricing } from "@/lib/pricing";

// Simple number formatter to avoid locale-related hydration issues
const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* ─── Inline SVG Icons ─── */
type IconProps = React.SVGProps<SVGSVGElement>;

function Sparkles(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.362 5.214A8.252 8.252 0 0 0 12 21 8.25 8.25 0 0 1 5.25 8.25"/></svg>; }
function Calculator(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 10h8"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>; }
function Hash(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></svg>; }
function Flame(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c0 4-2 8-2 8s-2-4-2-8 5.5-2 4 0z"/><path d="M12 12c0 7 2 7 2 0 0-7-5-7-2 0z"/><path d="M19 12c0 2.6-2.5 5.2-4 5.2"/><path d="M5 12c0 2.6 2.5 5.2 4 5.2"/></svg>; }
function Brain(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5c.4-.2.7-.4 1-.5"/><path d="M9 5.2c1.9-1.9 4.4-2.7 7.5 0"/><path d="M17 8c1.4 1.4 2 3 1.8 5.2"/><path d="M8.8 13.2c-1.8.5-3.6-1-4.8-3.2"/><path d="M12 20c2 0 4.5-1 6-3"/><path d="M6 17c-2.5-2.5-3-5-1.5-7.5"/></svg>; }
function Bot(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>; }
function Layers(props: IconProps) { return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>; }
type CalculationResult = {
  inputTokens: number;
  cost: ReturnType<typeof calculateCost>;
  modelName: string;
};

type ModelComparison = {
  id: string;
  name: string;
  provider: ModelPricing["provider"];
  cost: number;
  inputCost: number;
  outputCost: number;
};

const CUSTOM_MODEL_ID = "custom-model";

const DEFAULT_CUSTOM_MODEL: ModelPricing = {
  id: CUSTOM_MODEL_ID,
  name: "Custom Model",
  provider: "generic",
  inputPricePerMillion: 1,
  outputPricePerMillion: 3,
  contextWindow: 128000,
  description: "Enter pricing for any model.",
};

/* ─── Grid Background ─── */
function GridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    let id: number;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);
    const draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.15)";
      ctx.lineWidth = 0.5;
      const grid = 40;
      for (let x = 0; x <= w; x += grid) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
      for (let y = 0; y <= h; y += grid) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
      for (let x = 0; x <= w; x += grid) {
        for (let y = 0; y <= h; y += grid) {
          ctx.beginPath(); ctx.arc(x,y,1.5,0,Math.PI*2); ctx.fillStyle="rgba(56,189,248,0.3)"; ctx.fill();
        }
      }
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(id); };
  }, []);
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0" style={{ background:"radial-gradient(circle at center, transparent 0%, #0a0a0a 90%)" }} />
    </div>
  );
}

/* ─── Main Page ─── */
export default function Home() {
  const [text, setText] = useState("");
  const [selectedModelId, setSelectedModelId] = useState(MODELS[0].id);
  const [customModel, setCustomModel] = useState<ModelPricing>(DEFAULT_CUSTOM_MODEL);
  const [outputTokens, setOutputTokens] = useState(1000);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [comparisons, setComparisons] = useState<ModelComparison[]>([]);
  const [focused, setFocused] = useState(false);

  const availableModels = useMemo(() => [...MODELS, customModel], [customModel]);
  const selectedModel = useMemo(() => availableModels.find((m) => m.id === selectedModelId) ?? availableModels[0], [availableModels, selectedModelId]);

  const computeTokens = useCallback((str: string) => {
    if (!str.trim()) return 0;
    return Math.ceil(str.trim().split(/\s+/).length * 1.3);
  }, []);

  const handleCalculate = useCallback(async () => {
    if (!text.trim()) { setResult(null); return; }
    setIsCalculating(true);
    await new Promise((r) => setTimeout(r, 500));
    const inputTokens = computeTokens(text);
    const costData = calculateCost(selectedModel, inputTokens, outputTokens);
    setResult({ inputTokens, cost: costData, modelName: selectedModel.name });
    const comp = availableModels.map((model) => {
      const cost = calculateCost(model, inputTokens, outputTokens);
      return { id: model.id, name: model.name, provider: model.provider, cost: cost.totalCost, inputCost: cost.inputCost, outputCost: cost.outputCost };
    }).sort((a,b) => a.cost - b.cost);
    setComparisons(comp);
    setIsCalculating(false);
  }, [text, selectedModel, outputTokens, computeTokens, availableModels]);

  useEffect(() => {
    const timer = setTimeout(() => handleCalculate(), 800);
    return () => clearTimeout(timer);
  }, [text, selectedModelId, outputTokens, handleCalculate]);

  const formatCurrency = (val: number) => (val < 0.01 ? val.toFixed(6) : val.toFixed(4));

  return (
    <div className="min-h-screen text-gray-100 font-sans selection:bg-sky-500/30 relative">
      <GridBackground />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero */}
        <motion.header initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} transition={{duration:0.8,ease:"easeOut"}} className="text-center mb-16">
          <motion.div initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}} transition={{delay:0.2}} className="inline-block mb-6">
            <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-lg shadow-sky-500/5">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span className="text-sm font-medium text-gray-300">Advanced LLM Cost Calculator</span>
            </div>
          </motion.div>
          <motion.h1 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-violet-400 to-fuchsia-400">
              Tokenize & Estimate
            </span>
          </motion.h1>
          <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.5}} className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Calculate real-time token costs across the universe of AI models.
          </motion.p>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Input */}
          <div className="lg:col-span-7 space-y-8">
            {/* Text Input */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/20"><Calculator className="w-5 h-5 text-sky-400" /></div>
                  <h2 className="text-xl font-semibold text-white">Input Text</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 font-mono bg-gray-900/50 px-3 py-1.5 rounded-lg border border-white/5">{text.length} chars</span>
                  <button onClick={() => { setText(""); setResult(null); }} className="text-xs px-4 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10 transition-all hover:border-white/20">Clear</button>
                </div>
              </div>
              <div className="relative group">
                {focused && <div className="absolute -inset-[1px] rounded-2xl pointer-events-none z-0 blur-md opacity-30" style={{ backgroundColor:"#0ea5e9" }} />}
                <textarea
                  value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                  placeholder="Paste your prompt, code, or any text here..."
                  className="relative z-10 w-full h-80 p-6 rounded-2xl bg-gray-900/80 border text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500/30 resize-none font-mono text-sm leading-relaxed transition-all duration-300"
                  style={{ borderColor: focused ? "rgba(14,165,233,0.3)" : "rgba(255,255,255,0.08)" }}
                />
                <div className="absolute bottom-4 right-4 z-20 flex max-w-[calc(100%-2rem)] flex-wrap justify-end gap-2">
                  <select
                    aria-label="Select model"
                    value={selectedModelId}
                    onChange={(e) => setSelectedModelId(e.target.value)}
                    className="max-w-48 rounded-lg border border-white/5 bg-gray-900/90 px-3 py-1.5 text-xs font-medium text-gray-300 shadow-lg shadow-black/20 outline-none backdrop-blur-sm transition-all hover:border-sky-500/30 focus:border-sky-500/40 focus:ring-2 focus:ring-sky-500/20"
                  >
                    {availableModels.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-900/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/5">
                    <span>{fmt(computeTokens(text))} tokens</span>
                    <span className="text-gray-700">|</span>
                    <span>{text.trim().split(/\s+/).filter(Boolean).length} words</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Custom Model Pricing */}
            {selectedModelId === CUSTOM_MODEL_ID && (
              <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.35}} className="bg-gray-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20"><Bot className="w-5 h-5 text-emerald-400" /></div>
                  <h2 className="text-xl font-semibold text-white">Custom Model Pricing</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-wider text-gray-500">Model name</span>
                    <input
                      value={customModel.name}
                      onChange={(e) => setCustomModel((model) => ({ ...model, name: e.target.value || DEFAULT_CUSTOM_MODEL.name }))}
                      className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-wider text-gray-500">Context window</span>
                    <input
                      type="number"
                      min="0"
                      value={customModel.contextWindow}
                      onChange={(e) => setCustomModel((model) => ({ ...model, contextWindow: Math.max(0, parseInt(e.target.value) || 0) }))}
                      className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 font-mono transition-all"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-wider text-gray-500">Input $ / 1M tokens</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={customModel.inputPricePerMillion}
                      onChange={(e) => setCustomModel((model) => ({ ...model, inputPricePerMillion: Math.max(0, parseFloat(e.target.value) || 0) }))}
                      className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 font-mono transition-all"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-wider text-gray-500">Output $ / 1M tokens</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={customModel.outputPricePerMillion}
                      onChange={(e) => setCustomModel((model) => ({ ...model, outputPricePerMillion: Math.max(0, parseFloat(e.target.value) || 0) }))}
                      className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 font-mono transition-all"
                    />
                  </label>
                </div>
              </motion.div>
            )}

            {/* Output Tokens */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.4}} className="bg-gray-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/20"><Hash className="w-5 h-5 text-fuchsia-400" /></div>
                <h2 className="text-xl font-semibold text-white">Expected Output Tokens</h2>
              </div>
              <div className="flex items-end gap-4 mb-6">
                <input type="number" value={outputTokens} onChange={(e) => setOutputTokens(Math.max(0, parseInt(e.target.value) || 0))}
                  className="flex-1 px-5 py-4 rounded-xl bg-gray-900/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-500/30 font-mono text-3xl text-center transition-all" />
              </div>
              <input type="range" min="0" max="128000" step="100" value={outputTokens} onChange={(e) => setOutputTokens(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-fuchsia-500 transition-all" />
              <div className="flex justify-between text-xs text-gray-500 mt-3 font-mono"><span>0</span><span>64k</span><span>128k</span></div>
            </motion.div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} transition={{delay:0.5}}>
              <div className="bg-gray-900/80 border border-white/10 rounded-2xl p-6 backdrop-blur-xl shadow-2xl shadow-black/50 sticky top-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20"><Flame className="w-5 h-5 text-amber-500" /></div>
                  <h2 className="text-xl font-semibold text-white">Cost Analysis</h2>
                </div>

                {isCalculating ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-sky-500/20 border-t-sky-400 rounded-full animate-spin" />
                    </div>
                    <p className="text-gray-400 mt-6 font-mono text-sm">Tokenizing & Calculating...</p>
                  </div>
                ) : result ? (
                  <AnimatePresence mode="wait">
                    <motion.div key={selectedModelId + outputTokens + text.length} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:0.3}} className="space-y-8">
                      {/* Total Cost */}
                      <div className="text-center py-8 relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500/10 to-violet-500/10 border border-white/5">
                        <div className="relative z-10 space-y-2">
                          <p className="text-sm text-gray-400 tracking-widest uppercase">Total Estimated Cost</p>
                          <p className="text-6xl font-extrabold text-white font-mono tracking-tighter">${formatCurrency(result.cost.totalCost)}</p>
                          <p className="text-sm text-gray-500 mt-2">using {result.modelName}</p>
                        </div>
                      </div>
                      {/* Token metrics */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-800/50 rounded-xl p-5 text-center border border-white/5">
                          <p className="text-xs text-gray-500 mb-1 tracking-widest uppercase">Input</p>
                          <p className="text-3xl font-bold text-white font-mono">{fmt(result.inputTokens)}</p>
                          <p className="text-xs text-gray-500 mt-1">tokens</p>
                        </div>
                        <div className="bg-gray-800/50 rounded-xl p-5 text-center border border-white/5">
                          <p className="text-xs text-gray-500 mb-1 tracking-widest uppercase">Output</p>
                          <p className="text-3xl font-bold text-white font-mono">{fmt(outputTokens)}</p>
                          <p className="text-xs text-gray-500 mt-1">tokens</p>
                        </div>
                      </div>
                      {/* Breakdown */}
                      <div className="space-y-1">
                        {[
                          { label:"Input Cost", value:result.cost.inputCost },
                          { label:"Output Cost", value:result.cost.outputCost },
                          { label:"Per 1M Input", value:selectedModel.inputPricePerMillion/100 },
                          { label:"Per 1M Output", value:selectedModel.outputPricePerMillion/100 },
                        ].map((item,i) => (
                          <motion.div key={item.label} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.1}} className="flex justify-between items-center py-3 border-b border-white/5 last:border-b-0">
                            <span className="text-sm text-gray-400">{item.label}</span>
                            <span className="text-sm font-mono text-gray-200">${formatCurrency(item.value)}</span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <Brain className="w-16 h-16 text-gray-700 mb-6" />
                    <p className="text-gray-500 max-w-xs mx-auto leading-relaxed">Enter text on the left and select a model to see real-time cost projections.</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Comparison */}
            {comparisons.length > 0 && (
              <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.6}}>
                <div className="bg-gray-900/80 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20"><Layers className="w-5 h-5 text-emerald-400" /></div>
                    <h2 className="text-xl font-semibold text-white">Model Comparison</h2>
                  </div>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2" style={{ scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.1) transparent" }}>
                    {comparisons.map((comp,idx) => {
                      const colors: Record<string,string> = { openai:"#10b981", anthropic:"#f59e0b", google:"#3b82f6", generic:"#8b5cf6" };
                      const color = colors[comp.provider] || "#8b5cf6";
                      const isS = selectedModel.name === comp.name;
                      const maxCost = comparisons[comparisons.length-1].cost || 1;
                      return (
                        <motion.div key={comp.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:idx*0.05}} onClick={() => setSelectedModelId(comp.id)}
                          className={`group flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-300 ${isS ? "bg-white/10 border-white/20" : "bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10"}`}>
                          <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full flex-shrink-0 transition-shadow duration-300" style={{ backgroundColor:color, boxShadow:isS ? `0 0 8px ${color}` : "none" }} />
                            <div>
                              <p className="text-sm font-bold text-white">{comp.name}</p>
                              <p className="text-xs text-gray-500 capitalize">{comp.provider}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-mono font-bold text-white mb-1">${formatCurrency(comp.cost)}</p>
                            <div className="w-28 h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div className="h-full rounded-full" style={{ backgroundColor:color }} initial={{width:0}} animate={{width:`${Math.max(5,(comp.cost/maxCost)*100)}%`}} transition={{duration:0.8,ease:"easeOut",delay:idx*0.05}} />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Footer */}
        <motion.footer initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1}} className="mt-24 pt-8 border-t border-white/5 text-center">
          <p className="text-sm text-gray-600">LLM Cost Calculator • Built with Next.js, TypeScript & Bun</p>
        </motion.footer>
      </div>
    </div>
  );
}
