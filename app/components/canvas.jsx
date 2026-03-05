"use client"
import { Canvas } from "@react-three/fiber"
import { OrbitControls, PerspectiveCamera, Environment } from "@react-three/drei"
import Cube3D from "./cube3d"

export default function CubeCanvas({ cube, curmove, onanimend, speed }) {
  return (
    <div className="flex-1 relative">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[4, 4, 4]} fov={45} />
        <OrbitControls 
          enablePan={false} 
          minDistance={3} 
          maxDistance={10} 
          makeDefault 
        />
        {/* Professional Lighting */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#3b82f6" />
        
        <Cube3D 
          cube={cube} 
          curmove={curmove} 
          onanimend={onanimend} 
          speed={speed} 
        />
        
        <Environment preset="city" />
      </Canvas>
    </div>
  )
}