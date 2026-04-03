import { PartMesh } from './PartMesh'

export function Wall({ wall, showBounds, showLabels, onHover }) {
  // Wall group is already positioned at wall.origin by Scene.jsx
  // Box mesh is centered, so offset by half-dimensions to align its corner with the group origin
  const halfDims = wall.dimensions.map((d) => d / 2)

  return (
    <group position={halfDims}>
      <PartMesh
        part={wall}
        color={wall.color}
        worldPosition={wall.center} // center for tooltip display
        label={wall.name}
        showLabel={showLabels}
        showBounds={showBounds}
        onHover={onHover}
      />
    </group>
  )
}
