"use client"
import { Shuffle, RotateCcw, Undo2, Play, Pause, Cpu, Pencil, Check } from "lucide-react"

export default function Sidebar({
  applymove, solvecube, solution, step, playing, setplaying, speed, setspeed, 
  shuffleCube, resetCube, undoMove, canUndo, solving, 
  view, setView, activeColor, setActiveColor
}) {
  const moves = ["U", "L", "F", "R", "D", "B"]
  const colors = [
    { id: "w", val: "bg-white" },
    { id: "y", val: "bg-yellow-400" },
    { id: "g", val: "bg-green-500" },
    { id: "b", val: "bg-blue-500" },
    { id: "r", val: "bg-red-500" },
    { id: "o", val: "bg-orange-500" },
  ]

  // Fix: Do not force 3D view here. Let the solver validate first.
  const handleSolveFromEdit = () => {
    solvecube() 
  }
  
  return (
    <aside className="w-80 bg-slate-900/95 border-l border-slate-800 p-5 flex flex-col gap-5 backdrop-blur-xl h-full shadow-2xl overflow-y-auto z-50">
      
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/40">
          <Cpu size={24} className="text-white"/>
        </div>
        <div>
          <h2 className="text-xl font-black text-white tracking-tight">SOLVER<span className="text-blue-500">PRO</span></h2>
          <p className="text-slate-400 text-[10px] font-mono uppercase tracking-widest">
            {view === "2D" ? "EDIT MODE" : "KOCIEMBA ENGINE"}
          </p>
        </div>
      </div>

      {view === "2D" ? (
        <>
          <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl text-xs text-blue-200 text-center">
            Tap the colors below, then tap the squares on the grid to paint your cube.
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Color</p>
            <div className="flex justify-between gap-2 p-3 bg-slate-950/50 rounded-xl border border-white/5">
              {colors.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveColor(c.id)}
                  className={`w-9 h-9 rounded-full border-2 transition-all ${c.val} ${activeColor === c.id ? "border-white scale-110 ring-2 ring-blue-500/50" : "border-transparent opacity-60 hover:opacity-100"}`}
                />
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-3">
             <button 
              onClick={() => setView("3D")}
              className="w-full py-4 rounded-xl font-bold text-slate-300 border border-slate-700 hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              Cancel Edit
            </button>
            <button 
              onClick={handleSolveFromEdit} 
              className="w-full py-4 bg-green-600 rounded-xl font-bold text-white shadow-lg shadow-green-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Check size={18} /> SAVE & SOLVE
            </button>
          </div>
        </>
      ) : (
        <>
          <button 
            onClick={() => setView("2D")}
            disabled={playing || solving}
            className="w-full py-3 bg-slate-800 rounded-xl font-bold text-blue-400 border border-blue-500/20 hover:bg-slate-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Pencil size={16} /> Edit Cube State
          </button>

          <div className="grid grid-cols-3 gap-2">
            <ToolButton onClick={shuffleCube} icon={<Shuffle size={16}/>} label="Scramble" color="purple" disabled={solving || playing} />
            <ToolButton onClick={resetCube} icon={<RotateCcw size={16}/>} label="Reset" color="blue" disabled={solving || playing} />
            <ToolButton onClick={undoMove} icon={<Undo2 size={16}/>} label="Undo" color="orange" disabled={!canUndo || solving || playing} />
          </div>

          <div className="bg-slate-950/30 p-3 rounded-xl border border-white/5 space-y-3">
            <div className="flex justify-between items-end">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Manual Input</p>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {moves.map(m => (
                <MoveBtn key={m} label={m} onClick={() => applymove(m)} disabled={playing || solving} highlight />
              ))}
              {moves.map(m => (
                <MoveBtn key={`${m}'`} label={`${m}'`} onClick={() => applymove(`${m}'`)} disabled={playing || solving} />
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-3">
           <button 
  onClick={solvecube} 
  disabled={solving || solution.length > 0} 
  className="w-full py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-white
  transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
  disabled:opacity-50 disabled:cursor-not-allowed"
>
  <span className="flex items-center justify-center gap-2">
    {solving ? "Computing..." : solution.length > 0 ? "Solution Found!" : "SOLVE CUBE"}
  </span>
</button>

            {solution.length > 0 && (
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4 animate-in slide-in-from-bottom-2">
                <button 
                  onClick={() => setplaying(!playing)} 
                  className={`w-full py-3 mb-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${playing ? "bg-red-500/20 text-red-400 border border-red-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"}`}
                >
                  {playing ? <><Pause size={14}/> PAUSE</> : <><Play size={14}/> AUTO PLAY</>}
                </button>
                
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 font-mono">SPEED</span>
                  <input 
                    type="range" min="50" max="600" value={speed} 
                    onChange={e => setspeed(+e.target.value)} 
                    className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none accent-blue-500" 
                  />
                </div>

                <div className="p-3 bg-black/30 rounded-lg border border-white/5 h-20 overflow-y-auto custom-scrollbar">
                  <div className="flex flex-wrap gap-1.5">
                    {solution.map((m, i) => (
                      <span key={i} className={`text-[10px] font-mono px-2 py-1 rounded transition-colors ${i === step ? "bg-blue-500 text-white shadow-sm shadow-blue-500/50" : i < step ? "text-slate-600" : "text-slate-400 bg-slate-800"}`}>
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  )
}

function ToolButton({ onClick, icon, label, disabled, color }) {
  const styles = {
    purple: "hover:bg-purple-500/20 text-purple-400 border-purple-500/20",
    blue: "hover:bg-blue-500/20 text-blue-400 border-blue-500/20",
    orange: "hover:bg-orange-500/20 text-orange-400 border-orange-500/20"
  }
  return (
    <button onClick={onClick} disabled={disabled} className={`flex flex-col items-center justify-center py-3 rounded-xl border bg-slate-800/50 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed ${styles[color]}`}>
      {icon}
      <span className="text-[9px] font-bold mt-1 uppercase">{label}</span>
    </button>
  )
}

function MoveBtn({ label, onClick, disabled, highlight }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`aspect-square rounded-lg font-bold text-[10px] transition-all hover:bg-slate-700 active:scale-95 disabled:opacity-30 ${highlight ? "bg-slate-800 text-blue-200" : "bg-slate-800/40 text-slate-500"}`}>
      {label}
    </button>
  )
}