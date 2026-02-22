
import React, { useState, useEffect, useRef } from 'react';
import { Play, RefreshCw, Cpu, Radio, FileText, Volume2, FastForward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const App = () => {
  const [gameState, setGameState] = useState('idle');
  const [timeLeft, setTimeLeft] = useState(45);
  const [data, setData] = useState(null);
  const [volume, setVolume] = useState(1);
  const [speechRate, setSpeechRate] = useState(1);
  const audioRef = useRef(null);

  // Sync Volume and Speed in Real-Time
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.playbackRate = speechRate;
    }
  }, [volume, speechRate]);

  const resetToStart = () => {
    if (audioRef.current) { 
      audioRef.current.pause(); 
      audioRef.current = null; 
    }
    setGameState('idle');
    setData(null);
    setTimeLeft(45);
  };

  const fetchSong = async () => {
    setGameState('loading');
    try {
      const res = await axios.get('http://localhost:8000/get-snippet');
      setData(res.data);
      setGameState('playing');
      setTimeLeft(45);
      const newAudio = new Audio(res.data.audioUrl);
      newAudio.volume = volume;
      newAudio.playbackRate = speechRate;
      newAudio.play();
      audioRef.current = newAudio;
    } catch (err) {
      alert("System Offline: Check Python Backend.");
      setGameState('idle');
    }
  };

  const handleManualReveal = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setGameState('revealed');
  };

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && gameState === 'playing') {
      handleManualReveal();
    }
  }, [gameState, timeLeft]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0a0f1e] text-[#e0f7fa] p-6 relative overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,212,255,0.05)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#00d4ff 1px, transparent 1px), linear-gradient(90deg, #00d4ff 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

      {/* HEADER: Cobalt Glow */}
      <div className="mb-10 text-center z-20">
        <h1 className="text-6xl font-black italic tracking-tighter text-white drop-shadow-[0_0_25px_rgba(0,212,255,0.4)] uppercase">
          9XM <span className="text-[#00d4ff]">BY</span> MACHINES
        </h1>
        <div className="flex justify-center items-center gap-4 mt-4">
           <div className="h-[2px] w-20 bg-gradient-to-r from-transparent to-[#00d4ff]" />
           <p className="text-[10px] font-mono tracking-[0.5em] text-[#7b61ff] uppercase font-bold">Neural Audio Protocol</p>
           <div className="h-[2px] w-20 bg-gradient-to-l from-transparent to-[#00d4ff]" />
        </div>
      </div>

      {/* THREE-COLUMN GRID */}
      <div className="grid grid-cols-3 gap-10 w-full max-w-[1700px] items-stretch z-10 px-8">
        
        {/* LEFT COLUMN: NEURAL WING */}
        <div className="flex flex-col gap-6">
          <div className="flex-1 bg-white/[0.02] border border-white/10 p-8 rounded-[3rem] backdrop-blur-2xl border-l-[#7b61ff] border-l-4 shadow-xl">
            <div className="flex items-center gap-3 mb-6 text-[#7b61ff] font-black text-xs uppercase tracking-widest">
              <Cpu size={20} /> Neural_Analysis_Live
            </div>
            <div className="space-y-4 font-mono text-[12px] text-slate-400">
              <p className="flex justify-between border-b border-white/5 pb-2"><span>BITRATE:</span> <span className="text-[#00d4ff]">320kbps</span></p>
              <p className="flex justify-between border-b border-white/5 pb-2"><span>LATENCY:</span> <span className="text-[#00d4ff]">0.02ms</span></p>
              <div className="pt-4">
                <p className="text-[10px] mb-2 text-[#7b61ff]">PROCESSING LOAD</p>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div animate={{ x: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }} className="h-full w-1/3 bg-[#7b61ff] shadow-[0_0_15px_#7b61ff]" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 p-8 rounded-[3rem] backdrop-blur-2xl">
             <div className="flex items-center gap-2 mb-6 text-[#7b61ff] font-bold text-[11px] uppercase tracking-wider">
                <FastForward size={18} /> Neural Speed
             </div>
             <input type="range" min="0.5" max="2.0" step="0.1" value={speechRate} onChange={(e) => setSpeechRate(parseFloat(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#7b61ff]" />
             <div className="flex justify-between mt-4 font-mono text-[10px] text-slate-400">
                <span>0.5x</span>
                <span className="text-[#e0f7fa] font-bold">{speechRate}x</span>
                <span>2.0x</span>
             </div>
          </div>
        </div>

        {/* CENTER COLUMN: THE CORE CONSOLE */}
        <div className="flex justify-center">
          <div className="w-full max-w-sm bg-white/[0.04] backdrop-blur-3xl border border-white/10 rounded-[4rem] p-10 shadow-2xl flex flex-col items-center min-h-[620px] justify-center relative border-t-[#00d4ff]/20">
            <AnimatePresence mode="wait">
              {gameState === 'idle' || gameState === 'loading' ? (
                <motion.div key="idle" className="flex flex-col items-center">
                  
                  {/* Styled Header Text above Play Button */}
                  <motion.div 
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mb-8"
                  >
                    <h2 className="text-3xl font-black italic tracking-tighter text-[#00d4ff] uppercase drop-shadow-[0_0_15px_rgba(0,212,255,0.7)]">
                      Press the button
                    </h2>
                  </motion.div>

                  <button onClick={fetchSong} className="w-28 h-28 rounded-full border-2 border-[#00d4ff]/30 flex items-center justify-center bg-[#00d4ff]/5 hover:bg-[#00d4ff]/20 shadow-[0_0_40px_rgba(0,212,255,0.1)] transition-all group">
                    <Play size={32} className="text-[#00d4ff] fill-[#00d4ff] group-hover:scale-110 transition-transform" />
                  </button>
                  <p className="mt-8 text-[#00d4ff] font-mono text-[10px] tracking-[0.5em] uppercase animate-pulse">Initialize Link</p>
                </motion.div>
              ) : (
                <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center gap-10">
                  <div className="relative w-52 h-52 flex items-center justify-center">
                    <div className="text-8xl font-mono font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">{timeLeft}</div>
                    <svg className="absolute w-full h-full -rotate-90">
                      <circle cx="104" cy="104" r="98" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="8" fill="transparent" />
                      <circle cx="104" cy="104" r="98" stroke="#00d4ff" strokeWidth="8" fill="transparent" strokeDasharray="615" strokeDashoffset={615 - (615 * timeLeft) / 45} className="transition-all duration-1000 ease-linear shadow-[0_0_20px_#00d4ff]" />
                    </svg>
                  </div>

                  {gameState === 'revealed' ? (
                    <div className="w-full space-y-6">
                      <div className="bg-white/5 border border-white/10 p-5 rounded-3xl text-center">
                        <p className="text-[#00d4ff] text-[9px] font-black tracking-widest mb-2 uppercase tracking-[0.3em] flex items-center justify-center gap-1">
                          <FileText size={10} /> Decoded Snippet
                        </p>
                        <p className="text-slate-200 text-[11px] italic leading-relaxed">"{data?.snippet}"</p>
                      </div>
                      <div className="p-8 bg-gradient-to-br from-[#00d4ff] to-[#006680] rounded-[3rem] text-white text-center shadow-xl border border-white/20">
                        <h2 className="text-3xl font-black uppercase mb-6 leading-tight tracking-tighter">{data?.songName}</h2>
                        <button onClick={resetToStart} className="w-full py-4 bg-black/30 text-[10px] rounded-2xl font-bold border border-white/10 flex items-center justify-center gap-2 transition-all"><RefreshCw size={14} /> RESTART SYSTEM</button>
                      </div>
                    </div>
                  ) : (
                    /* Confirm Identity styled as H2 */
                    <button 
                      onClick={handleManualReveal} 
                      className="text-3xl font-black italic tracking-tighter text-[#00d4ff] uppercase drop-shadow-[0_0_20px_rgba(0,212,255,0.8)] hover:scale-105 transition-transform"
                    >
                      Confirm Identity
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT COLUMN: SPECTRAL WING */}
        <div className="flex flex-col gap-6">
          <div className="flex-1 bg-white/[0.02] border border-white/10 p-8 rounded-[3rem] backdrop-blur-xl border-r-[#00d4ff] border-r-4 shadow-xl text-right">
            <div className="flex items-center gap-3 mb-6 text-[#00d4ff] font-black text-xs uppercase tracking-widest justify-end">
               Spectral_Stream_R <Radio size={20} />
            </div>
            <div className="space-y-4 font-mono text-[12px] text-slate-400">
               <p className="flex justify-between border-b border-white/5 pb-2"><span>SIGNAL:</span> <span className="text-[#00d4ff]">98.4%</span></p>
               <p className="flex justify-between border-b border-white/5 pb-2"><span>STATUS:</span> <span className="text-[#00d4ff]">LOCKED</span></p>
               <div className="pt-4">
                  <p className="text-[10px] mb-2 text-[#00d4ff]">OSCILLATION</p>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden flex justify-end">
                    <motion.div animate={{ width: ["100%", "20%", "90%"] }} transition={{ repeat: Infinity, duration: 3 }} className="h-full bg-[#00d4ff] shadow-[0_0_15px_#00d4ff]" />
                  </div>
               </div>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 p-8 rounded-[3rem] backdrop-blur-2xl">
             <div className="flex items-center gap-2 mb-6 text-[#00d4ff] font-bold text-[11px] uppercase tracking-wider justify-end">
                Master Gain <Volume2 size={18} />
             </div>
             <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00d4ff]" />
             <div className="flex justify-between mt-4 font-mono text-[10px] text-slate-400">
                <span>0%</span>
                <span className="text-[#e0f7fa] font-bold">{Math.round(volume * 100)}%</span>
                <span>100%</span>
             </div>
          </div>
        </div>

      </div>

      {/* FOOTER */}
      <div className="mt-12 w-full max-w-7xl h-10 bg-white/[0.02] border border-white/10 rounded-full flex items-center px-10 overflow-hidden z-10 opacity-60 backdrop-blur-sm">
        <motion.div animate={{ x: [0, -1500] }} transition={{ repeat: Infinity, duration: 35, ease: "linear" }} className="flex gap-24 whitespace-nowrap text-[9px] font-mono text-slate-500 uppercase tracking-[0.3em]">
           <span>Neural_Protocol_STABLE</span> <span>Signal_Lock_Established: 102.4.9</span> <span>Encryption_Key: AES_256_RSA</span> <span>Authorized_Personnel_Only</span>
        </motion.div>
      </div>
    </div>
  );
};

export default App;