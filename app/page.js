"use client"
import { useEffect, useState, useCallback, useRef } from "react"
import Cube from "cubejs"
import CubeCanvas from "./components/canvas"
import Cube2D from "./components/cube2d"
import Sidebar from "./components/sidebar"
import Header from "./components/header"

if (typeof window !== 'undefined') {
  try { Cube.initSolver(); } catch (e) {}
}

const FACE_ORDER = ["U", "R", "F", "D", "L", "B"]
const COLOR_MAP = { U: "w", R: "r", F: "g", D: "y", L: "o", B: "b" }
const REVERSE_MAP = { w: "U", r: "R", g: "F", y: "D", o: "L", b: "B" }
const POSSIBLE_MOVES = ["U", "U'", "U2", "D", "D'", "D2", "L", "L'", "L2", "R", "R'", "R2", "F", "F'", "F2", "B", "B'", "B2"]
const SOLVED_STATE = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB"

export default function Page() {
  const [cube, setCube] = useState(createCube())
  const [solution, setSolution] = useState([])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(300)
  const [curMove, setCurMove] = useState(null)
  const [view, setView] = useState("3D") 
  const [activeColor, setActiveColor] = useState("w") 

  const isBusy = useRef(false)
  const [history, setHistory] = useState([])

  function createCube() {
    return {
      U: Array(9).fill("w"), D: Array(9).fill("y"),
      F: Array(9).fill("g"), B: Array(9).fill("b"),
      L: Array(9).fill("o"), R: Array(9).fill("r"),
    }
  }

  const handlePaint = (face, index) => {
    setCube(prev => {
      const newCube = { ...prev }
      newCube[face] = [...prev[face]]
      newCube[face][index] = activeColor
      return newCube
    })
    setSolution([])
    setStep(0)
    setPlaying(false)
  }


  const generateSolution = useCallback(() => {
    if (isBusy.current) return


    const counts = { w:0, y:0, g:0, b:0, r:0, o:0 }
    Object.values(cube).flat().forEach(c => counts[c]++)
    const invalidColors = Object.entries(counts).filter(([_, count]) => count !== 9)
    
    if (invalidColors.length > 0) {
      alert("IMPOSSIBLE CUBE: Invalid Color Counts! Each color must appear exactly 9 times.")
      return
    }

    const startStr = getCubeString(cube)
    if (startStr === SOLVED_STATE) { 
      alert("Cube is already solved!")
      setView("3D")
      return 
    }


    setTimeout(() => {
      try {

        const bfsResult = solveBFS(startStr)
        if (bfsResult) {
          setSolution(bfsResult)
          setView("3D") 
          setStep(0)
          setPlaying(false)
          return
        }


        const solver = Cube.fromString(startStr)
        const resultStr = solver.solve()
        

        const moves = resultStr ? resultStr.split(" ").filter(Boolean) : []


        const isLegitMoveSequence = moves.length > 0 && moves.every(m => POSSIBLE_MOVES.includes(m))
        
        if (!isLegitMoveSequence) {
          throw new Error("Library rejected state: " + resultStr)
        }
        const testCube = Cube.fromString(startStr)
        moves.forEach(m => testCube.move(m))

        if (testCube.asString() !== SOLVED_STATE) {
          throw new Error("Simulated solution failed. Mathematical edge case detected.")
        }


        setSolution(moves)
        setView("3D") 
        setStep(0)
        setPlaying(false)

      } catch (err) {
        console.error("Solver Rejected State:", err)
        alert(
          "IMPOSSIBLE CUBE DETECTED!\n\n" +
          "This configuration is mathematically impossible to solve on a standard Rubik's Cube.\n\n" +
          "Causes:\n" +
          "1. A single corner is twisted.\n" +
          "2. A single edge is flipped.\n" +
          "3. Two pieces are swapped (Parity Error).\n\n" +
          "Please fix your physical cube or correct the colors in Edit Mode."
        )
      }
    }, 50)
  }, [cube])

  function solveBFS(startStr) {
    if (startStr === SOLVED_STATE) return []
    let queue = [{ str: startStr, path: [] }]
    let visited = new Set([startStr])
    let nodesChecked = 0
    const MAX_NODES = 25000 

    while (queue.length > 0) {
      if (nodesChecked > MAX_NODES) return null 
      const { str, path } = queue.shift()
      nodesChecked++
      if (path.length >= 4) continue 

      for (let move of POSSIBLE_MOVES) {
        const nextCube = Cube.fromString(str)
        nextCube.move(move)
        const nextStr = nextCube.asString()
        if (nextStr === SOLVED_STATE) return [...path, move]
        if (!visited.has(nextStr)) {
          visited.add(nextStr)
          queue.push({ str: nextStr, path: [...path, move] })
        }
      }
    }
    return null
  }

  const executeMove = useCallback((move, record = true) => {
    if (isBusy.current) return
    isBusy.current = true
    setCurMove(move)
    if (record) {
      setHistory(prev => [...prev, move])
      setSolution([])
      setStep(0)
      setPlaying(false)
    }
  }, [])

  const onAnimationComplete = useCallback((finishedMove) => {
    setCube(prev => {
      try {
        const currentStr = getCubeString(prev)
        const nextCubeObj = Cube.fromString(currentStr)
        nextCubeObj.move(finishedMove)
        return parseCubeString(nextCubeObj.asString())
      } catch (e) { return prev }
    })
    setCurMove(null)
    isBusy.current = false
  }, [])

  const performShuffle = () => {
    if (isBusy.current) return
    const moves = ["U", "D", "L", "R", "F", "B", "U'", "D'", "L'", "R'", "F'", "B'", "U2", "F2", "R2"]
    let tempCube = JSON.parse(JSON.stringify(cube))
    for (let i = 0; i < 20; i++) {
      const rnd = moves[Math.floor(Math.random() * moves.length)]
      const currentStr = getCubeString(tempCube)
      const nextCubeObj = Cube.fromString(currentStr)
      nextCubeObj.move(rnd)
      tempCube = parseCubeString(nextCubeObj.asString())
    }
    setCube(tempCube)
    setSolution([]); setStep(0); setHistory([]); setPlaying(false);
  }

  const performUndo = () => {
    if (isBusy.current || history.length === 0) return
    const lastMove = history[history.length - 1]
    let inverse = lastMove
    if (lastMove.includes("2")) inverse = lastMove
    else if (lastMove.includes("'")) inverse = lastMove.replace("'", "")
    else inverse = lastMove + "'"
    executeMove(inverse, false)
    setHistory(prev => prev.slice(0, -1))
  }

  const getCubeString = (c) => FACE_ORDER.map(f => c[f].map(val => REVERSE_MAP[val]).join("")).join("")
  const parseCubeString = (str) => {
    const newCube = createCube()
    let idx = 0
    for (const face of FACE_ORDER) {
      for (let i = 0; i < 9; i++) {
        newCube[face][i] = COLOR_MAP[str[idx]]
        idx++
      }
    }
    return newCube
  }

  useEffect(() => {
    let timeout
    if (playing && !isBusy.current && step < solution.length) {
      const move = solution[step]
      executeMove(move, false)
      timeout = setTimeout(() => setStep(s => s + 1), speed + 50)
    } else if (step >= solution.length && playing) {
      setPlaying(false)
    }
    return () => clearTimeout(timeout)
  }, [playing, step, solution, speed, executeMove])

  return (
    <div className="h-screen flex flex-col bg-[#0b1120] text-white overflow-hidden select-none">
      <Header />
      <main className="flex flex-1 overflow-hidden relative">
        {view === "3D" ? (
          <CubeCanvas 
            cube={cube} 
            curmove={curMove} 
            onanimend={onAnimationComplete} 
            speed={playing ? speed : 300} 
          />
        ) : (
          <div className="flex-1 bg-[#0b1120] overflow-auto flex items-center justify-center">
             <Cube2D cube={cube} onPaint={handlePaint} />
          </div>
        )}
        
        <div className="absolute top-0 right-0 h-full z-10">
          <Sidebar 
            applymove={executeMove} 
            solvecube={generateSolution} 
            solution={solution} 
            step={step} 
            playing={playing} 
            setplaying={setPlaying} 
            speed={speed} 
            setspeed={setSpeed}
            solving={false}
            shuffleCube={performShuffle} 
            resetCube={() => { setCube(createCube()); setSolution([]); setStep(0); setHistory([]); setPlaying(false); }}
            undoMove={performUndo}
            canUndo={history.length > 0}
            view={view}
            setView={setView}
            activeColor={activeColor}
            setActiveColor={setActiveColor}
          />
        </div>
      </main>
    </div>
  )
}