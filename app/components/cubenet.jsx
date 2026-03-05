const colorMap = {
  w: "#ffffff",
  y: "#facc15",
  g: "#22c55e",
  b: "#3b82f6",
  r: "#ef4444",
  o: "#fb923c",
}

function Face({ data }) {
  return (
    <div className="grid grid-cols-3 gap-0.5 border border-black/20 bg-black/10 p-0.5 rounded">
      {data.map((c, i) => (
        <div
          key={i}
          className="w-4 h-4 rounded-sm border border-black/10"
          style={{ backgroundColor: colorMap[c] }}
        />
      ))}
    </div>
  )
}

export default function CubeNet({ cube }) {
  return (
    <div className="flex flex-col items-center gap-0.5 scale-90 origin-center">
      <Face data={cube.U} />
      <div className="flex gap-0.5">
        <Face data={cube.L} />
        <Face data={cube.F} />
        <Face data={cube.R} />
        <Face data={cube.B} />
      </div>
      <Face data={cube.D} />
    </div>
  )
}