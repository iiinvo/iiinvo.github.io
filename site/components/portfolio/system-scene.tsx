'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { skills, type SkillId } from '@/lib/portfolio-data'

const COLORS = {
  paper: '#f2ede3',
  cobalt: '#3f5df4',
  orange: '#ff7442',
  paperShade: '#d8d0c2',
  slate: '#56687c',
  graphite: '#26313e',
  plinth: '#1c2631',
  plinthTop: '#232f3c',
} as const

const BASE_Y = -0.66
const PIPE_Y = BASE_Y + 0.06
const ring = skills.map((skill) => skill.id)
const RING_COUNT = ring.length

const MODULE_POSITIONS: Record<SkillId, [number, number, number]> = {
  edge: [-2.35, BASE_Y, -1.05],
  identity: [0, BASE_Y, -1.85],
  observe: [2.35, BASE_Y, -1.05],
  automate: [2.3, BASE_Y, 1.35],
  data: [-0.05, BASE_Y, 1.8],
  compute: [-2.35, BASE_Y, 1.3],
}

// Angle at which a model reads best, and the direction the camera looks from.
const FACING = -0.28
const CAMERA_AZIMUTH = Math.atan2(8.1, 9.8)

/** Turn of the whole ring that brings a module to the front. */
function turnToFront(id: SkillId) {
  const [x, , z] = MODULE_POSITIONS[id]
  return CAMERA_AZIMUTH - Math.atan2(x, z)
}

type DragTracker = { current: number }

interface SystemSceneProps {
  selectedId: SkillId
  onSelect: (id: SkillId) => void
  reducedMotion: boolean
  active: boolean
}

interface BlockProps {
  args: [number, number, number]
  position?: [number, number, number]
  rotation?: [number, number, number]
  radius?: number
  color: string
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
  opacity?: number
}

function Surface({
  color,
  roughness = 0.6,
  metalness = 0.08,
  emissive,
  emissiveIntensity = 0,
  opacity = 1,
}: {
  color: string
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
  opacity?: number
}) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissive ? emissiveIntensity : 0}
      transparent={opacity < 1}
      opacity={opacity}
    />
  )
}

function Block({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.08,
  color,
  roughness,
  metalness,
  emissive,
  emissiveIntensity,
  opacity,
}: BlockProps) {
  const safeRadius = Math.max(0.002, Math.min(radius, Math.min(...args) / 2 - 0.003))
  const geometry = useMemo(
    () => new RoundedBoxGeometry(args[0], args[1], args[2], 4, safeRadius),
    [args[0], args[1], args[2], safeRadius],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={position} rotation={rotation} castShadow receiveShadow>
      <Surface
        color={color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        opacity={opacity}
      />
    </mesh>
  )
}

function ResponsiveCamera() {
  const camera = useThree((state) => state.camera)
  const width = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)

  useEffect(() => {
    const aspect = width / Math.max(height, 1)
    const scale = aspect < 1 ? 1.34 : aspect < 1.2 ? 1.16 : aspect < 1.5 ? 1.04 : 0.97

    camera.position.set(8.1 * scale, 7.4 * scale, 9.8 * scale)
    camera.lookAt(0, -0.2, 0)
    camera.updateProjectionMatrix()
  }, [camera, width, height])

  return null
}

function OrbitRig({
  children,
  selectedId,
  reducedMotion,
  dragRef,
}: {
  children: ReactNode
  selectedId: SkillId
  reducedMotion: boolean
  dragRef: DragTracker
}) {
  const groupRef = useRef<THREE.Group>(null)
  const gl = useThree((state) => state.gl)
  const drag = useRef({
    active: false,
    pointerId: -1,
    x: 0,
    y: 0,
    targetX: 0.08,
    targetY: turnToFront(selectedId),
  })

  useEffect(() => {
    // Shortest way round from wherever the ring is now, also after a drag.
    const difference = turnToFront(selectedId) - drag.current.targetY
    drag.current.targetY += Math.atan2(Math.sin(difference), Math.cos(difference))
    drag.current.targetX = 0.08
  }, [selectedId])

  useEffect(() => {
    const element = gl.domElement

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return

      drag.current.active = true
      drag.current.pointerId = event.pointerId
      drag.current.x = event.clientX
      drag.current.y = event.clientY
      dragRef.current = 0
      element.setPointerCapture(event.pointerId)
      element.style.cursor = 'grabbing'
    }

    const handleMove = (event: PointerEvent) => {
      if (!drag.current.active || event.pointerId !== drag.current.pointerId) return

      const deltaX = event.clientX - drag.current.x
      const deltaY = event.clientY - drag.current.y
      drag.current.x = event.clientX
      drag.current.y = event.clientY
      dragRef.current += Math.abs(deltaX) + Math.abs(deltaY)
      drag.current.targetY += deltaX * 0.0075
      drag.current.targetX = THREE.MathUtils.clamp(
        drag.current.targetX + deltaY * 0.0045,
        -0.24,
        0.48,
      )
    }

    const handleUp = (event: PointerEvent) => {
      if (!drag.current.active) return

      drag.current.active = false
      if (element.hasPointerCapture(event.pointerId)) {
        element.releasePointerCapture(event.pointerId)
      }
      element.style.cursor = 'grab'
    }

    element.addEventListener('pointerdown', handleDown)
    element.addEventListener('pointermove', handleMove)
    element.addEventListener('pointerup', handleUp)
    element.addEventListener('pointercancel', handleUp)

    return () => {
      element.removeEventListener('pointerdown', handleDown)
      element.removeEventListener('pointermove', handleMove)
      element.removeEventListener('pointerup', handleUp)
      element.removeEventListener('pointercancel', handleUp)
      element.style.cursor = 'grab'
    }
  }, [gl, dragRef])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return

    const damping = reducedMotion ? 1 : 1 - Math.exp(-delta * (drag.current.active ? 7 : 3.2))
    const idle = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.25) * 0.055

    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, drag.current.targetY + idle, damping)
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, drag.current.targetX, damping)
  })

  return (
    <group ref={groupRef} rotation={[0.08, turnToFront(ring[0]), 0]}>
      {children}
    </group>
  )
}

function Plinth() {
  return (
    <group>
      <Block
        args={[7.5, 0.38, 6.25]}
        radius={0.2}
        position={[0, -0.89, 0]}
        color={COLORS.plinth}
        roughness={0.9}
        metalness={0.04}
      />
      <Block
        args={[7.14, 0.04, 5.9]}
        radius={0.018}
        position={[0, -0.68, 0]}
        color={COLORS.plinthTop}
        roughness={0.82}
        metalness={0.06}
      />
    </group>
  )
}

function Hub({ reducedMotion }: { reducedMotion: boolean }) {
  const pulseRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!pulseRef.current) return
    const scale = reducedMotion ? 1 : 1 + Math.sin(state.clock.elapsedTime * 2.1) * 0.12
    pulseRef.current.scale.setScalar(scale)
  })

  return (
    <group position={[0, BASE_Y + 0.024, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[0.42, 0.48, 64]} />
        <meshStandardMaterial
          color={COLORS.slate}
          roughness={0.6}
          metalness={0.2}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <circleGeometry args={[0.3, 48]} />
        <meshStandardMaterial color={COLORS.graphite} roughness={0.6} metalness={0.25} />
      </mesh>
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.1, 32]} />
        <meshStandardMaterial
          color={COLORS.orange}
          emissive={COLORS.orange}
          emissiveIntensity={0.7}
          roughness={0.4}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function SelectionBeacon({
  selectedId,
  reducedMotion,
}: {
  selectedId: SkillId
  reducedMotion: boolean
}) {
  const beaconRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.MeshBasicMaterial>(null)
  const position = MODULE_POSITIONS[selectedId]

  useFrame((state) => {
    if (!beaconRef.current) return

    const phase = reducedMotion ? 0.45 : (state.clock.elapsedTime % 2.2) / 2.2
    const scale = 1 + phase * 0.16
    beaconRef.current.scale.set(scale, scale, 1)
    if (materialRef.current) materialRef.current.opacity = 0.85 - phase * 0.55
  })

  return (
    <mesh
      ref={beaconRef}
      position={[position[0], BASE_Y + 0.026, position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[0.98, 1.05, 64]} />
      <meshBasicMaterial
        ref={materialRef}
        color={COLORS.orange}
        transparent
        opacity={0.85}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  )
}

function Pipeline({
  pipes,
  activePipes,
  reducedMotion,
}: {
  pipes: THREE.CatmullRomCurve3[]
  activePipes: Set<number>
  reducedMotion: boolean
}) {
  const packetRefs = useRef<Array<THREE.Mesh | null>>([])
  const packets = useMemo(
    () =>
      Array.from({ length: RING_COUNT * 2 }, (_, index) => ({
        pipe: index % RING_COUNT,
        phase: (index * 0.618 + Math.floor(index / RING_COUNT) * 0.5) % 1,
      })),
    [],
  )

  useFrame((state) => {
    packets.forEach((packet, index) => {
      const mesh = packetRefs.current[index]
      if (!mesh) return

      const isActive = activePipes.has(packet.pipe)
      const speed = isActive ? 0.28 : 0.085
      const t = reducedMotion
        ? (packet.phase + 0.25) % 1
        : (packet.phase + state.clock.elapsedTime * speed) % 1
      const point = pipes[packet.pipe].getPointAt(t)

      mesh.position.set(point.x, PIPE_Y + 0.1, point.z)
      mesh.scale.setScalar(isActive ? 1 : 0.72)
    })
  })

  return (
    <>
      {pipes.map((curve, index) => {
        const isActive = activePipes.has(index)

        return (
          <mesh key={index}>
            <tubeGeometry args={[curve, 56, 0.045, 8, false]} />
            <meshStandardMaterial
              color={isActive ? COLORS.cobalt : COLORS.slate}
              emissive={isActive ? COLORS.cobalt : '#000000'}
              emissiveIntensity={isActive ? 0.55 : 0}
              roughness={0.45}
              metalness={0.16}
              transparent
              opacity={isActive ? 1 : 0.55}
            />
          </mesh>
        )
      })}

      {packets.map((packet, index) => {
        const isActive = activePipes.has(packet.pipe)

        return (
          <mesh
            key={index}
            ref={(node) => {
              packetRefs.current[index] = node
            }}
          >
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshBasicMaterial
              color={isActive ? COLORS.orange : COLORS.paper}
              transparent
              opacity={isActive ? 1 : 0.5}
              toneMapped={false}
            />
          </mesh>
        )
      })}
    </>
  )
}

function EdgeModule({ reducedMotion }: { reducedMotion: boolean }) {
  const orbRef = useRef<THREE.Mesh>(null)
  const ringRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (reducedMotion) return

    const time = state.clock.elapsedTime
    if (orbRef.current) orbRef.current.position.y = 0.86 + Math.sin(time * 1.25) * 0.055
    if (ringRef.current) ringRef.current.rotation.z = time * 0.35
  })

  return (
    <>
      <Block
        args={[1.72, 0.2, 1.18]}
        position={[0, 0.1, 0]}
        radius={0.1}
        color={COLORS.slate}
        roughness={0.72}
        metalness={0.1}
      />
      <Block
        args={[0.3, 1.08, 0.48]}
        position={[-0.56, 0.76, 0]}
        radius={0.12}
        color={COLORS.cobalt}
        roughness={0.5}
        emissive={COLORS.cobalt}
        emissiveIntensity={0.14}
      />
      <Block
        args={[0.3, 1.08, 0.48]}
        position={[0.56, 0.76, 0]}
        radius={0.12}
        color={COLORS.cobalt}
        roughness={0.5}
        emissive={COLORS.cobalt}
        emissiveIntensity={0.14}
      />
      <Block
        args={[1.52, 0.28, 0.52]}
        position={[0, 1.4, 0]}
        radius={0.12}
        color={COLORS.cobalt}
        roughness={0.5}
        emissive={COLORS.cobalt}
        emissiveIntensity={0.14}
      />
      <Block
        args={[0.82, 0.06, 0.3]}
        position={[0, 1.56, 0]}
        radius={0.028}
        color={COLORS.paper}
        roughness={0.55}
      />

      <group position={[0, 0.85, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh ref={ringRef} castShadow>
          <torusGeometry args={[0.35, 0.025, 12, 56]} />
          <meshStandardMaterial color={COLORS.paper} roughness={0.45} transparent opacity={0.85} />
        </mesh>
      </group>

      <mesh ref={orbRef} position={[0, 0.85, 0.02]} castShadow>
        <sphereGeometry args={[0.23, 36, 36]} />
        <meshStandardMaterial
          color={COLORS.orange}
          emissive={COLORS.orange}
          emissiveIntensity={0.38}
          roughness={0.35}
        />
      </mesh>
    </>
  )
}

function IdentityModule() {
  return (
    <>
      <Block
        args={[1.7, 0.2, 1.16]}
        position={[0, 0.1, 0]}
        radius={0.1}
        color={COLORS.slate}
        roughness={0.72}
        metalness={0.1}
      />
      <Block
        args={[0.44, 0.1, 0.38]}
        position={[0, 0.24, 0]}
        radius={0.04}
        color={COLORS.graphite}
      />

      <group position={[0, 0.92, 0]} rotation={[0, -0.26, 0.045]}>
        <Block args={[1.1, 1.36, 0.18]} radius={0.11} color={COLORS.paper} roughness={0.58} />

        <mesh position={[0, 0.34, 0.1]} castShadow>
          <torusGeometry args={[0.2, 0.055, 16, 44]} />
          <meshStandardMaterial
            color={COLORS.cobalt}
            roughness={0.45}
            emissive={COLORS.cobalt}
            emissiveIntensity={0.12}
          />
        </mesh>
        <mesh position={[0, 0.34, 0.1]}>
          <circleGeometry args={[0.075, 28]} />
          <meshStandardMaterial
            color={COLORS.orange}
            emissive={COLORS.orange}
            emissiveIntensity={0.28}
            roughness={0.45}
          />
        </mesh>

        <Block
          args={[0.62, 0.075, 0.035]}
          position={[0, 0.02, 0.1]}
          radius={0.03}
          color={COLORS.cobalt}
        />
        <Block
          args={[0.46, 0.065, 0.035]}
          position={[-0.08, -0.13, 0.1]}
          radius={0.03}
          color={COLORS.graphite}
          roughness={0.7}
        />
        <Block
          args={[0.34, 0.065, 0.035]}
          position={[-0.14, -0.26, 0.1]}
          radius={0.03}
          color={COLORS.graphite}
          roughness={0.7}
        />
        <Block
          args={[0.24, 0.13, 0.08]}
          position={[0.4, 0.7, 0.12]}
          radius={0.04}
          color={COLORS.orange}
          emissive={COLORS.orange}
          emissiveIntensity={0.3}
        />
      </group>
    </>
  )
}

function ComputeModule({
  selected,
  reducedMotion,
}: {
  selected: boolean
  reducedMotion: boolean
}) {
  const upperRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!upperRef.current) return
    const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.012
    const targetY = 0.98 + (selected ? 0.06 : 0) + bob
    upperRef.current.position.y = THREE.MathUtils.lerp(
      upperRef.current.position.y,
      targetY,
      1 - Math.exp(-delta * 8),
    )
  })

  return (
    <>
      <Block
        args={[1.68, 0.2, 1.3]}
        position={[0, 0.1, 0]}
        radius={0.1}
        color={COLORS.slate}
        roughness={0.72}
        metalness={0.1}
      />
      <Block
        args={[1.42, 0.28, 1.08]}
        position={[0, 0.37, 0]}
        radius={0.075}
        color={COLORS.paper}
        roughness={0.58}
      />

      {[-0.38, 0, 0.38].map((x) => (
        <Block
          key={x}
          args={[0.2, 0.055, 0.05]}
          position={[x, 0.37, 0.548]}
          radius={0.02}
          color={COLORS.graphite}
          roughness={0.7}
        />
      ))}

      <Block
        args={[1.2, 0.28, 0.94]}
        position={[0.03, 0.68, 0.02]}
        rotation={[0, 0.1, 0]}
        radius={0.075}
        color={COLORS.cobalt}
        roughness={0.5}
        emissive={COLORS.cobalt}
        emissiveIntensity={0.14}
      />

      <group ref={upperRef} position={[0, 0.98, 0]}>
        <Block
          args={[0.96, 0.24, 0.76]}
          rotation={[0, -0.08, 0]}
          radius={0.07}
          color={COLORS.paper}
          roughness={0.58}
        />
        <Block
          args={[0.3, 0.15, 0.3]}
          position={[0.22, 0.18, 0.08]}
          radius={0.05}
          color={COLORS.orange}
          emissive={COLORS.orange}
          emissiveIntensity={0.32}
        />
      </group>
    </>
  )
}

function DataModule({ reducedMotion }: { reducedMotion: boolean }) {
  const orbitRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!orbitRef.current || reducedMotion) return
    orbitRef.current.rotation.y += delta * 0.35
  })

  const discs = [
    { y: 0.33, color: COLORS.paper, emissive: false },
    { y: 0.65, color: COLORS.paperShade, emissive: false },
    { y: 0.97, color: COLORS.cobalt, emissive: true },
  ]
  const orbitAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]

  return (
    <>
      <Block
        args={[1.68, 0.18, 1.3]}
        position={[0, 0.09, 0]}
        radius={0.1}
        color={COLORS.slate}
        roughness={0.72}
        metalness={0.1}
      />

      {discs.map((disc) => (
        <mesh key={disc.y} position={[0, disc.y, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.28, 56]} />
          <Surface
            color={disc.color}
            roughness={0.56}
            emissive={disc.emissive ? COLORS.cobalt : undefined}
            emissiveIntensity={0.12}
          />
        </mesh>
      ))}

      {[0.49, 0.81].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.59, 0.026, 12, 64]} />
          <meshStandardMaterial color={COLORS.graphite} roughness={0.7} />
        </mesh>
      ))}

      <mesh position={[0, 1.16, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.09, 40]} />
        <meshStandardMaterial
          color={COLORS.orange}
          emissive={COLORS.orange}
          emissiveIntensity={0.32}
          roughness={0.45}
        />
      </mesh>

      <group ref={orbitRef} position={[0, 1.24, 0]}>
        {orbitAngles.map((angle, index) => (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 0.36, 0, Math.sin(angle) * 0.36]}
            castShadow
          >
            <sphereGeometry args={[index === 0 ? 0.075 : 0.06, 20, 20]} />
            <meshStandardMaterial color={index === 0 ? COLORS.orange : COLORS.paper} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </>
  )
}

function Gear({
  position,
  radius,
  teeth,
  color,
  speed,
  reducedMotion,
  selected,
}: {
  position: [number, number, number]
  radius: number
  teeth: number
  color: string
  speed: number
  reducedMotion: boolean
  selected: boolean
}) {
  const gearRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!gearRef.current || reducedMotion) return
    gearRef.current.rotation.y += delta * speed * (selected ? 1.8 : 1)
  })

  return (
    <group ref={gearRef} position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.16, 48]} />
        <meshStandardMaterial
          color={color}
          roughness={0.52}
          metalness={0.1}
          emissive={color}
          emissiveIntensity={0.15}
        />
      </mesh>

      {Array.from({ length: teeth }).map((_, index) => {
        const angle = (index / teeth) * Math.PI * 2

        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * (radius + 0.05), 0, Math.sin(angle) * (radius + 0.05)]}
            rotation={[0, -angle, 0]}
            castShadow
          >
            <boxGeometry args={[0.15, 0.16, 0.13]} />
            <meshStandardMaterial
              color={color}
              roughness={0.52}
              metalness={0.1}
              emissive={color}
              emissiveIntensity={0.15}
            />
          </mesh>
        )
      })}

      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.24, 28]} />
        <meshStandardMaterial color={COLORS.paper} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.06, 20]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  )
}

function AutomationModule({
  selected,
  reducedMotion,
}: {
  selected: boolean
  reducedMotion: boolean
}) {
  return (
    <>
      <Block
        args={[1.68, 0.22, 1.36]}
        position={[0, 0.11, 0]}
        radius={0.1}
        color={COLORS.slate}
        roughness={0.72}
        metalness={0.1}
      />

      <Gear
        position={[-0.32, 0.33, -0.12]}
        radius={0.56}
        teeth={10}
        color={COLORS.cobalt}
        speed={0.3}
        reducedMotion={reducedMotion}
        selected={selected}
      />
      <Gear
        position={[0.48, 0.33, 0.36]}
        radius={0.32}
        teeth={8}
        color={COLORS.orange}
        speed={-0.525}
        reducedMotion={reducedMotion}
        selected={selected}
      />

      <Block
        args={[0.3, 0.2, 0.3]}
        position={[0.62, 0.34, -0.46]}
        radius={0.045}
        color={COLORS.paper}
      />
      <Block
        args={[0.26, 0.2, 0.26]}
        position={[0.62, 0.54, -0.46]}
        radius={0.04}
        color={COLORS.paper}
      />
      <Block
        args={[0.22, 0.16, 0.22]}
        position={[0.62, 0.72, -0.46]}
        radius={0.04}
        color={COLORS.orange}
        emissive={COLORS.orange}
        emissiveIntensity={0.28}
      />
    </>
  )
}

function ObserveModule({ reducedMotion }: { reducedMotion: boolean }) {
  const ringARef = useRef<THREE.Group>(null)
  const ringBRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (reducedMotion) return
    if (ringARef.current) ringARef.current.rotation.y += delta * 0.35
    if (ringBRef.current) ringBRef.current.rotation.y -= delta * 0.55
  })

  return (
    <>
      <Block
        args={[1.68, 0.18, 1.26]}
        position={[0, 0.09, 0]}
        radius={0.1}
        color={COLORS.slate}
        roughness={0.72}
        metalness={0.1}
      />

      <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.32, 0.1, 36]} />
        <meshStandardMaterial
          color={COLORS.cobalt}
          roughness={0.5}
          emissive={COLORS.cobalt}
          emissiveIntensity={0.14}
        />
      </mesh>

      <mesh position={[0, 0.77, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.095, 1.1, 28]} />
        <meshStandardMaterial color={COLORS.paper} roughness={0.5} />
      </mesh>

      {[0.42, 0.5].map((y, index) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[index === 0 ? 0.22 : 0.16, 0.028, 12, 48]} />
          <meshStandardMaterial
            color={COLORS.orange}
            roughness={0.45}
            emissive={COLORS.orange}
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}

      <group ref={ringARef} position={[0, 1.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.56, 0.045, 16, 72]} />
          <meshStandardMaterial color={COLORS.paper} roughness={0.45} />
        </mesh>
      </group>

      <group ref={ringBRef} position={[0, 1.42, 0]}>
        <mesh rotation={[Math.PI / 2 + 0.5, 0, 0.25]} castShadow>
          <torusGeometry args={[0.42, 0.04, 16, 64]} />
          <meshStandardMaterial
            color={COLORS.cobalt}
            roughness={0.45}
            emissive={COLORS.cobalt}
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>

      <mesh position={[0, 1.42, 0]} castShadow>
        <sphereGeometry args={[0.2, 36, 36]} />
        <meshStandardMaterial
          color={COLORS.orange}
          emissive={COLORS.orange}
          emissiveIntensity={0.35}
          roughness={0.35}
        />
      </mesh>
    </>
  )
}

function ModuleContent({
  id,
  selected,
  reducedMotion,
}: {
  id: SkillId
  selected: boolean
  reducedMotion: boolean
}) {
  switch (id) {
    case 'edge':
      return <EdgeModule reducedMotion={reducedMotion} />
    case 'identity':
      return <IdentityModule />
    case 'compute':
      return <ComputeModule selected={selected} reducedMotion={reducedMotion} />
    case 'data':
      return <DataModule reducedMotion={reducedMotion} />
    case 'automate':
      return <AutomationModule selected={selected} reducedMotion={reducedMotion} />
    case 'observe':
      return <ObserveModule reducedMotion={reducedMotion} />
    default:
      return null
  }
}

function SceneModule({
  id,
  selected,
  onSelect,
  dragRef,
  reducedMotion,
}: {
  id: SkillId
  selected: boolean
  onSelect: (id: SkillId) => void
  dragRef: DragTracker
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const gl = useThree((state) => state.gl)
  const base = MODULE_POSITIONS[id]

  useEffect(() => {
    if (!hovered) return

    const element = gl.domElement
    element.style.cursor = 'pointer'

    return () => {
      element.style.cursor = 'grab'
    }
  }, [hovered, gl])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    const targetScale = selected ? 1.045 : hovered ? 1.025 : 1
    const targetY = base[1] + (selected ? 0.04 : hovered ? 0.018 : 0)
    const damping = 1 - Math.exp(-delta * 9)

    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, damping))
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damping)
  })

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    if (dragRef.current > 6) return
    onSelect(id)
  }

  return (
    <group
      ref={groupRef}
      position={base}
      onClick={handleClick}
      onPointerEnter={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <group rotation={[0, FACING - turnToFront(id), 0]}>
        <ModuleContent id={id} selected={selected} reducedMotion={reducedMotion} />
      </group>
    </group>
  )
}

function SceneContents({
  selectedId,
  onSelect,
  reducedMotion,
}: Omit<SystemSceneProps, 'active'>) {
  const dragRef = useRef(0)
  const selectedIndex = ring.indexOf(selectedId)

  const activePipes = useMemo(() => {
    const previousIndex = (selectedIndex - 1 + RING_COUNT) % RING_COUNT
    return new Set<number>([selectedIndex, previousIndex])
  }, [selectedIndex])

  const pipes = useMemo(
    () =>
      ring.map((layerId, index) => {
        const from = MODULE_POSITIONS[layerId]
        const to = MODULE_POSITIONS[ring[(index + 1) % RING_COUNT]]
        const start = new THREE.Vector3(from[0], PIPE_Y, from[2])
        const end = new THREE.Vector3(to[0], PIPE_Y, to[2])
        const middle = start.clone().add(end).multiplyScalar(0.5)
        middle.lerp(new THREE.Vector3(0, PIPE_Y, 0), 0.07)

        return new THREE.CatmullRomCurve3([start, middle, end], false, 'catmullrom', 0.5)
      }),
    [],
  )

  return (
    <>
      <ResponsiveCamera />
      <ambientLight intensity={0.82} />
      <directionalLight
        position={[6, 10, 7]}
        intensity={2.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-7, 5, -6]} intensity={1.05} color={COLORS.cobalt} />
      <directionalLight position={[0, 4, 10]} intensity={0.3} color={COLORS.paper} />

      <OrbitRig selectedId={selectedId} reducedMotion={reducedMotion} dragRef={dragRef}>
        <Plinth />
        <Pipeline pipes={pipes} activePipes={activePipes} reducedMotion={reducedMotion} />
        <Hub reducedMotion={reducedMotion} />

        {ring.map((id) => (
          <SceneModule
            key={id}
            id={id}
            selected={selectedId === id}
            onSelect={onSelect}
            dragRef={dragRef}
            reducedMotion={reducedMotion}
          />
        ))}

        <SelectionBeacon selectedId={selectedId} reducedMotion={reducedMotion} />
      </OrbitRig>
    </>
  )
}

export default function SystemScene({
  selectedId,
  onSelect,
  reducedMotion,
  active,
}: SystemSceneProps) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.7]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [8.1, 7.4, 9.8], fov: 28, near: 0.1, far: 80 }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, -0.2, 0)
        gl.toneMappingExposure = 1
      }}
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
    >
      <SceneContents selectedId={selectedId} onSelect={onSelect} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
