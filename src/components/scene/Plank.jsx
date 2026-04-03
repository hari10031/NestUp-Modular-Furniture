import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PartMesh } from './PartMesh'

export function Plank({
  plank,
  wallOrigin,
  cabinetOrigin,
  explodedView,
  index,
  showBounds,
  showLabels,
  onHover,
}) {
  const groupRef = useRef()
  const halfDims = plank.dimensions.map((d) => d / 2)
  const baseZ = plank.origin[2] + halfDims[2]

  useFrame(() => {
    if (!groupRef.current) return
    const targetZ = baseZ + (explodedView ? 50 : 0) * (index + 1)
    groupRef.current.position.z += (targetZ - groupRef.current.position.z) * 0.12
  })

  // Position plank at its origin + half dimensions (to center the mesh)
  const localPosition = [
    plank.origin[0] + halfDims[0],
    plank.origin[1] + halfDims[1],
    baseZ,
  ]
  const worldPosition = [
    wallOrigin[0] + cabinetOrigin[0] + localPosition[0],
    wallOrigin[1] + cabinetOrigin[1] + localPosition[1],
    wallOrigin[2] + cabinetOrigin[2] + localPosition[2] + (explodedView ? 50 : 0) * (index + 1),
  ]

  return (
    <group position={localPosition} ref={groupRef}>
      <PartMesh
        part={plank}
        color={plank.color}
        worldPosition={worldPosition}
        label={plank.name || plank.id}
        showLabel={showLabels}
        showBounds={showBounds}
        onHover={onHover}
      />
    </group>
  )
}
