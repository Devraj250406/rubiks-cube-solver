"use client"
import { useEffect, useRef, useState, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

const COLORS = { 
  w: "#ffffff", y: "#fbbf24", g: "#22c55e", 
  b: "#3b82f6", r: "#ef4444", o: "#f97316",
  x: "#1f2937" 
}

export default function Cube3D({ cube, curmove, onanimend, speed }) {
  const groupRef = useRef()
  const [activeAnim, setActiveAnim] = useState(null)
  const isAnimatingRef = useRef(false)
  const progress = useRef(0)

  useEffect(() => {
    if (curmove && !isAnimatingRef.current) {
      isAnimatingRef.current = true 
      const face = curmove[0]
      const isPrime = curmove.includes("'")
      const isDouble = curmove.includes("2")
      
      const AXIS_MAP = {
        U: { vec: [0, 1, 0], filter: (x,y,z) => y === 1 },
        D: { vec: [0, 1, 0], filter: (x,y,z) => y === -1 },
        R: { vec: [1, 0, 0], filter: (x,y,z) => x === 1 },
        L: { vec: [1, 0, 0], filter: (x,y,z) => x === -1 },
        F: { vec: [0, 0, 1], filter: (x,y,z) => z === 1 },
        B: { vec: [0, 0, 1], filter: (x,y,z) => z === -1 },
      }

      const moveData = AXIS_MAP[face]
      if (!moveData) { isAnimatingRef.current = false; onanimend(curmove); return }

      let dir = (face === 'U' || face === 'R' || face === 'F') ? -1 : 1
      if (isPrime) dir *= -1

      setActiveAnim({
        axis: new THREE.Vector3(...moveData.vec),
        filter: moveData.filter,
        total: (Math.PI / 2) * (isDouble ? 2 : 1),
        dir,
        original: curmove
      })
      progress.current = 0
    }
  }, [curmove, onanimend])

  useFrame((_, delta) => {
    if (!activeAnim || !groupRef.current) return
    const duration = speed / 1000
    const step = (activeAnim.total / duration) * delta
    
    if (progress.current + step >= activeAnim.total) {
      const remaining = activeAnim.total - progress.current
      groupRef.current.rotateOnAxis(activeAnim.axis, remaining * activeAnim.dir)
      groupRef.current.rotation.set(0, 0, 0)
      
      const done = activeAnim.original
      setActiveAnim(null)
      progress.current = 0
      isAnimatingRef.current = false
      onanimend(done)
    } else {
      groupRef.current.rotateOnAxis(activeAnim.axis, step * activeAnim.dir)
      progress.current += step
    }
  })

  const geometry = useMemo(() => new THREE.BoxGeometry(0.96, 0.96, 0.96), [])
  
  const getColors = (x, y, z) => {
    const faces = {}
    if (y === 1) faces.U = COLORS[cube.U[(z+1)*3 + (x+1)]]
    if (y === -1) faces.D = COLORS[cube.D[(1-z)*3 + (x+1)]]
    if (z === 1) faces.F = COLORS[cube.F[(1-y)*3 + (x+1)]]
    if (z === -1) faces.B = COLORS[cube.B[(1-y)*3 + (1-x)]]
    if (x === 1) faces.R = COLORS[cube.R[(1-y)*3 + (1-z)]]
    if (x === -1) faces.L = COLORS[cube.L[(1-y)*3 + (z+1)]]

    return [
      faces.R || COLORS.x, faces.L || COLORS.x,
      faces.U || COLORS.x, faces.D || COLORS.x,
      faces.F || COLORS.x, faces.B || COLORS.x
    ]
  }

  const moving = []
  const static_ = []

  for (let x=-1; x<=1; x++) {
    for (let y=-1; y<=1; y++) {
      for (let z=-1; z<=1; z++) {
        const isMoving = activeAnim && activeAnim.filter(x,y,z)
        const materials = getColors(x,y,z).map(c => new THREE.MeshStandardMaterial({ 
          color: c, roughness: 0.1, metalness: 0.1 
        }))
        
        const component = (
          <mesh 
            key={`${x}${y}${z}`} 
            position={[x, y, z]} 
            geometry={geometry} 
            material={materials}
          />
        )
        isMoving ? moving.push(component) : static_.push(component)
      }
    }
  }

  return (
    <>
      <group ref={groupRef}>{moving}</group>
      <group>{static_}</group>
    </>
  )
}