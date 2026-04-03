import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { AxesHelper, GridHelper, PCFSoftShadowMap, Box3, Vector3 } from 'three'
import { OrbitControls } from '@react-three/drei'
import { Box, IconButton, Tooltip } from '@mui/material'
import CameraAltIcon from '@mui/icons-material/CameraAlt'
import { Wall } from './Wall'
import { Cabinet } from './Cabinet'
import { HoverTooltip } from './HoverTooltip'
import { useViewerStore } from '../../store/viewerStore'

function Helpers({ showGrid, showAxes, sceneCenter, sceneSize }) {
  const gridRef = useRef()
  const axesRef = useRef()

  useEffect(() => {
    if (gridRef.current) gridRef.current.visible = showGrid
    if (axesRef.current) axesRef.current.visible = showAxes
  }, [showGrid, showAxes])

  // Scale grid based on scene size
  const gridSize = Math.max(sceneSize[0], sceneSize[2], 2000)
  const grid = useMemo(() => new GridHelper(gridSize, 32, '#546e7a', '#263238'), [gridSize])
  const axes = useMemo(() => new AxesHelper(gridSize / 4), [gridSize])

  return (
    <group position={[sceneCenter[0], 0, sceneCenter[2]]}>
      <primitive ref={gridRef} object={grid} />
      <primitive ref={axesRef} object={axes} />
    </group>
  )
}

// Component to auto-fit camera to scene bounds
function CameraController({ model, controlsRef }) {
  const { camera } = useThree()
  const hasInitialized = useRef(false)

  useEffect(() => {
    if (hasInitialized.current || !model) return
    hasInitialized.current = true

    // Calculate scene bounding box
    const wallOrigin = model.wall.origin
    const wallDims = model.wall.dimensions
    const cabinetOrigin = model.cabinet.origin
    const cabinetDims = model.cabinet.dimensions

    // Cabinet world position
    const cabinetWorldMin = [
      wallOrigin[0] + cabinetOrigin[0],
      wallOrigin[1] + cabinetOrigin[1],
      wallOrigin[2] + cabinetOrigin[2],
    ]
    const cabinetWorldMax = [
      cabinetWorldMin[0] + cabinetDims[0],
      cabinetWorldMin[1] + cabinetDims[1],
      cabinetWorldMin[2] + cabinetDims[2],
    ]

    // Scene bounds (cabinet is what we want to focus on)
    const box = new Box3(
      new Vector3(...cabinetWorldMin),
      new Vector3(...cabinetWorldMax)
    )
    const center = new Vector3()
    const size = new Vector3()
    box.getCenter(center)
    box.getSize(size)

    // Position camera to see the cabinet
    const maxDim = Math.max(size.x, size.y, size.z)
    const fov = camera.fov * (Math.PI / 180)
    const cameraDistance = Math.abs(maxDim / Math.sin(fov / 2)) * 0.8

    camera.position.set(
      center.x + cameraDistance * 0.6,
      center.y + cameraDistance * 0.4,
      center.z + cameraDistance * 0.6
    )
    camera.lookAt(center)
    camera.near = 1
    camera.far = cameraDistance * 10
    camera.updateProjectionMatrix()

    // Update OrbitControls target
    if (controlsRef.current) {
      controlsRef.current.target.copy(center)
      controlsRef.current.update()
    }
  }, [model, camera, controlsRef])

  return null
}

export function Scene({ model }) {
  // Use individual selectors for proper re-render on state changes
  const wallVisible = useViewerStore((s) => s.visibility.wall)
  const cabinetVisible = useViewerStore((s) => s.visibility.cabinet)
  const plankVisibility = useViewerStore((s) => s.visibility.planks)
  const hoveredPart = useViewerStore((s) => s.hoveredPart)
  const options = useViewerStore((s) => s.options)
  const initialize = useViewerStore((s) => s.initialize)
  const setHoveredPart = useViewerStore((s) => s.setHoveredPart)
  const controlsRef = useRef()
  const hasInitialized = useRef(false)

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true
      initialize(model)
    }
  }, [initialize, model])

  const visibility = { wall: wallVisible, cabinet: cabinetVisible, planks: plankVisibility }

  // Calculate scene center and size for helpers
  const sceneInfo = useMemo(() => {
    const wallOrigin = model.wall.origin
    const cabinetOrigin = model.cabinet.origin
    const cabinetDims = model.cabinet.dimensions
    const center = [
      wallOrigin[0] + cabinetOrigin[0] + cabinetDims[0] / 2,
      0,
      wallOrigin[2] + cabinetOrigin[2] + cabinetDims[2] / 2,
    ]
    const size = [cabinetDims[0] * 2, cabinetDims[1] * 2, cabinetDims[2] * 2]
    return { center, size }
  }, [model])

  const handleScreenshot = () => {
    const canvas = document.querySelector('canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'cabinet-scene.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
      <Tooltip title="Export screenshot">
        <IconButton
          onClick={handleScreenshot}
          sx={{ position: 'absolute', top: 10, right: 10, zIndex: 10, bgcolor: 'rgba(255,255,255,0.08)' }}
        >
          <CameraAltIcon />
        </IconButton>
      </Tooltip>
      <Canvas
        shadows
        camera={{ position: [360, 240, 360], fov: 48, near: 0.1, far: 50000 }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true
          gl.shadowMap.type = PCFSoftShadowMap
        }}
      >
        <color attach="background" args={['#0f172a']} />
        <ambientLight intensity={0.5} />
        <directionalLight
          castShadow
          position={[
            sceneInfo.center[0] + 500,
            sceneInfo.center[1] + 800,
            sceneInfo.center[2] + 300
          ]}
          intensity={1.25}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <CameraController model={model} controlsRef={controlsRef} />
        <OrbitControls ref={controlsRef} enablePan enableZoom enableRotate maxDistance={10000} minDistance={50} />
        <Helpers showGrid={options.showGrid} showAxes={options.showAxes} sceneCenter={sceneInfo.center} sceneSize={sceneInfo.size} />

        {/* Wall group - always present for coordinate system, but wall mesh visibility toggleable */}
        <group position={model.wall.origin}>
          {wallVisible && (
            <Wall
              wall={model.wall}
              showBounds={options.showBoundingBoxes}
              showLabels={options.showLabels}
              onHover={setHoveredPart}
            />
          )}

          {cabinetVisible && (
            <Cabinet
              cabinet={model.cabinet}
              wallOrigin={model.wall.origin}
              visibility={visibility}
              explodedView={options.explodedView}
              showBounds={options.showBoundingBoxes}
              showLabels={options.showLabels}
              onHover={setHoveredPart}
            />
          )}
        </group>

        {hoveredPart && <HoverTooltip hoveredPart={hoveredPart} />}
      </Canvas>
    </Box>
  )
}
