import { useMemo } from 'react'
import { Html, Line } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import { useViewerStore } from '../../store/viewerStore'

export function PartMesh({ part, color, worldPosition, label, showLabel, showBounds, onHover }) {
  const hoveredPart = useViewerStore((s) => s.hoveredPart)
  const isHovered = hoveredPart?.id === part.id

  const boundsLines = useMemo(() => {
    const box = new Box3().setFromCenterAndSize(new Vector3(0, 0, 0), new Vector3(...part.dimensions))
    const min = box.min
    const max = box.max

    return [
      [[min.x, min.y, min.z], [max.x, min.y, min.z], [max.x, max.y, min.z], [min.x, max.y, min.z], [min.x, min.y, min.z]],
      [[min.x, min.y, max.z], [max.x, min.y, max.z], [max.x, max.y, max.z], [min.x, max.y, max.z], [min.x, min.y, max.z]],
      [[min.x, min.y, min.z], [min.x, min.y, max.z]],
      [[max.x, min.y, min.z], [max.x, min.y, max.z]],
      [[max.x, max.y, min.z], [max.x, max.y, max.z]],
      [[min.x, max.y, min.z], [min.x, max.y, max.z]],
    ]
  }, [part.dimensions])

  return (
    <>
      <mesh
        castShadow
        receiveShadow
        onPointerOver={(event) => {
          event.stopPropagation()
          onHover({ ...part, position: worldPosition })
        }}
        onPointerOut={(event) => {
          event.stopPropagation()
          onHover(null)
        }}
      >
        <boxGeometry args={part.dimensions} />
        <meshStandardMaterial color={isHovered ? '#ffd54f' : color} roughness={0.4} metalness={0.08} />
      </mesh>
      {showLabel && (
        <Html
          position={[0, part.dimensions[1] / 2 + 8, 0]}
          distanceFactor={20}
          style={{ pointerEvents: 'none' }}
        >
          <div style={{ background: 'rgba(0,0,0,0.65)', color: '#fff', fontSize: 11, borderRadius: 4, padding: '3px 6px' }}>
            {label}
          </div>
        </Html>
      )}
      {showBounds &&
        boundsLines.map((points, index) => (
          <Line key={`${part.id}-bbox-${index}`} points={points} color="#4fc3f7" lineWidth={1} />
        ))}
    </>
  )
}
