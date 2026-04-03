import { PartMesh } from './PartMesh'
import { Plank } from './Plank'

export function Cabinet({
  cabinet,
  wallOrigin,
  visibility,
  explodedView,
  showBounds,
  showLabels,
  onHover,
}) {
  // Position cabinet group at cabinet.origin (relative to wall origin which is parent group)
  const halfDims = cabinet.dimensions.map((d) => d / 2)
  const cabinetWorldCenter = [
    wallOrigin[0] + cabinet.origin[0] + halfDims[0],
    wallOrigin[1] + cabinet.origin[1] + halfDims[1],
    wallOrigin[2] + cabinet.origin[2] + halfDims[2],
  ]

  return (
    <group position={cabinet.origin}>
      {/* Offset mesh so its origin corner aligns with the group position */}
      <group position={halfDims}>
        <PartMesh
          part={cabinet}
          color={cabinet.color}
          worldPosition={cabinetWorldCenter}
          label={cabinet.name}
          showLabel={showLabels}
          showBounds={showBounds}
          onHover={onHover}
        />
      </group>
      {cabinet.planks.map(
        (plank, index) =>
          visibility.planks[plank.id] && (
            <Plank
              key={plank.id}
              plank={plank}
              index={index}
              wallOrigin={wallOrigin}
              cabinetOrigin={cabinet.origin}
              explodedView={explodedView}
              showBounds={showBounds}
              showLabels={showLabels}
              onHover={onHover}
            />
          ),
      )}
    </group>
  )
}
