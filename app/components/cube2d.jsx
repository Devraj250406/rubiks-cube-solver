"use client"

function FaceGrid({ faceData, faceName, onPaint }) {
  const COLORS = { 
    w: "bg-white", y: "bg-yellow-400", g: "bg-green-500", 
    b: "bg-blue-500", r: "bg-red-500", o: "bg-orange-500" 
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{faceName}</span>
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-800 rounded border border-slate-700">
        {faceData.map((color, idx) => (
          <button
            key={idx}
            onClick={() => onPaint(faceName[0], idx)} 
            className={`w-8 h-8 rounded-sm ${COLORS[color]} hover:opacity-80 transition-opacity border border-black/10`}
          />
        ))}
      </div>
    </div>
  )
}

export default function Cube2D({ cube, onPaint }) {

  
  return (
    <div className="flex flex-col items-center justify-center h-full animate-in fade-in zoom-in duration-300">
      <div className="grid grid-cols-4 gap-4 items-center">
        
        {/* ROW 1: Empty, U, Empty, Empty */}
        <div className="col-start-2 flex justify-center">
          <FaceGrid faceData={cube.U} faceName="UP" onPaint={onPaint} />
        </div>

        {/* ROW 2: L, F, R, B */}
        <div className="col-start-1 row-start-2">
           <FaceGrid faceData={cube.L} faceName="LEFT" onPaint={onPaint} />
        </div>
        <div className="col-start-2 row-start-2">
           <FaceGrid faceData={cube.F} faceName="FRONT" onPaint={onPaint} />
        </div>
        <div className="col-start-3 row-start-2">
           <FaceGrid faceData={cube.R} faceName="RIGHT" onPaint={onPaint} />
        </div>
        <div className="col-start-4 row-start-2">
           <FaceGrid faceData={cube.B} faceName="BACK" onPaint={onPaint} />
        </div>

        {/* ROW 3: Empty, D, Empty, Empty */}
        <div className="col-start-2 row-start-3 flex justify-center">
          <FaceGrid faceData={cube.D} faceName="DOWN" onPaint={onPaint} />
        </div>

      </div>
    </div>
  )
}