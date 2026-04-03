import { Html } from '@react-three/drei'

export function HoverTooltip({ hoveredPart }) {
  if (!hoveredPart) return null

  return (
    <Html position={[hoveredPart.position[0], hoveredPart.position[1] + 24, hoveredPart.position[2]]} center>
      <div
        style={{
          background: 'rgba(17,25,47,0.95)',
          color: '#e3f2fd',
          border: '1px solid rgba(79,195,247,0.6)',
          borderRadius: 8,
          padding: '8px 10px',
          fontSize: 12,
          minWidth: 170,
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: 6 }}>{hoveredPart.id}</div>
        <div>
          <strong>Dim:</strong> [{hoveredPart.dimensions.map((n) => n.toFixed(1)).join(', ')}]
        </div>
        <div>
          <strong>Pos:</strong> [{hoveredPart.position.map((n) => n.toFixed(1)).join(', ')}]
        </div>
      </div>
    </Html>
  )
}
