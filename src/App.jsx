import {
  Environment,
  MeshTransmissionMaterial,
  useGLTF,
} from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeVertices } from 'three-stdlib'
import { useControls } from 'leva'

const colorA = new THREE.Color('#00CC9B')
const colorB = new THREE.Color('#e600ff')
const lerpedColor = new THREE.Color()

export default function App() {
  return <CanvasContent />
}

function SceneControls() {
  const { camera } = useThree()

  const cam = useControls('Camera', {
    posX: { value: 0.5, min: -20, max: 20, step: 0.1 },
    posY: { value: 1, min: -20, max: 20, step: 0.1 },
    posZ: { value: 10, min: 1, max: 50, step: 0.1 },
    fov: { value: 50, min: 10, max: 120, step: 1 },
  })

  useFrame(() => {
    camera.position.set(cam.posX, cam.posY, cam.posZ)
    camera.fov = cam.fov
    camera.updateProjectionMatrix()
  })

  return null
}

function CanvasContent() {
  const dof = useControls('Depth of Field', {
    enabled: true,
    focusDistance: { value: 0.01, min: 0, max: 0.1, step: 0.001 },
    focalLength: { value: 0.05, min: 0, max: 0.5, step: 0.001 },
    bokehScale: { value: 10, min: 0, max: 30, step: 0.5 },
    height: { value: 700, min: 100, max: 2000, step: 50 },
  })

  const bloom = useControls('Bloom', {
    enabled: true,
    intensity: { value: 0.1, min: 0, max: 2, step: 0.01 },
    luminanceThreshold: { value: 0.5, min: 0, max: 1, step: 0.01 },
    luminanceSmoothing: { value: 0.9, min: 0, max: 1, step: 0.01 },
  })

  const vignette = useControls('Vignette', {
    enabled: true,
    offset: { value: 0.1, min: 0, max: 1, step: 0.01 },
    darkness: { value: 0.6, min: 0, max: 1.5, step: 0.01 },
  })

  const light1 = useControls('Light — Magenta', {
    intensity: { value: 5, min: 0, max: 20, step: 0.1 },
    color: '#e600ff',
    x: { value: 5, min: -10, max: 10, step: 0.1 },
    y: { value: 5, min: -10, max: 10, step: 0.1 },
    z: { value: 5, min: -10, max: 10, step: 0.1 },
  })

  const light2 = useControls('Light — Green', {
    intensity: { value: 2, min: 0, max: 20, step: 0.1 },
    color: '#00ff51',
    x: { value: -5, min: -10, max: 10, step: 0.1 },
    y: { value: 3, min: -10, max: 10, step: 0.1 },
    z: { value: -5, min: -10, max: 10, step: 0.1 },
  })

  const light3 = useControls('Light — Blue', {
    intensity: { value: 1, min: 0, max: 20, step: 0.1 },
    color: '#0056ec',
    x: { value: 0, min: -10, max: 10, step: 0.1 },
    y: { value: -5, min: -10, max: 10, step: 0.1 },
    z: { value: -5, min: -10, max: 10, step: 0.1 },
  })

  return (
    <>
      <Canvas
        style={{ width: '100vw', height: '100vh' }}
        gl={{
          antialias: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          alpha: true,
        }}
        dpr={[1, 2]}
        camera={{ position: [0.5, 1, 10], fov: 50 }}
      >
        <SceneControls />
        <Environment
          files="/hdri/GSG_HC005_A041_HDRISTUDIOvol2041.hdr"
          background
          backgroundRotation={[0, Math.PI / 2.3, 0]}
          intensity={0.1}
          blur={0.1}
        />

        <pointLight
          position={[light1.x, light1.y, light1.z]}
          intensity={light1.intensity}
          color={light1.color}
        />
        <pointLight
          position={[light2.x, light2.y, light2.z]}
          intensity={light2.intensity}
          color={light2.color}
        />
        <pointLight
          position={[light3.x, light3.y, light3.z]}
          intensity={light3.intensity}
          color={light3.color}
        />

        <GlassModel />

        <EffectComposer multisampling={0}>
          {dof.enabled && (
            <DepthOfField
              focusDistance={dof.focusDistance}
              focalLength={dof.focalLength}
              bokehScale={dof.bokehScale}
              height={dof.height}
            />
          )}
          {bloom.enabled && (
            <Bloom
              intensity={bloom.intensity}
              luminanceThreshold={bloom.luminanceThreshold}
              luminanceSmoothing={bloom.luminanceSmoothing}
              blendFunction={BlendFunction.ADD}
            />
          )}
          {vignette.enabled && (
            <Vignette
              offset={vignette.offset}
              darkness={vignette.darkness}
              blendFunction={BlendFunction.NORMAL}
            />
          )}
        </EffectComposer>
      </Canvas>
    </>
    // <Canvas
    //   style={{ width: '100vw', height: '100vh' }}
    //   gl={{
    //     antialias: false,
    //     toneMapping: THREE.ACESFilmicToneMapping,
    //     alpha: true,
    //     powerPreference: 'high-performance',
    //   }}
    //   dpr={[1, 1.5]}
    //   camera={{ position: [0.5, 1, 5], fov: 35 }}
    // >
    //   <Environment
    //     files="/hdri/GSG_HC005_A041_HDRISTUDIOvol2041.hdr"
    //     background={true}
    //     backgroundRotation={[0, Math.PI / 2.3, 0]}
    //     intensity={0.1}
    //     blur={0.1}
    //   />

    //   <pointLight position={[5, 5, 5]} intensity={5} color="#e600ff" />
    //   <pointLight position={[-5, 3, -5]} intensity={2} color="#00ff51" />
    //   <pointLight position={[0, -5, -5]} intensity={1} color="#0056ec" />
    //   <GlassModel />

    //   <EffectComposer multisampling={0}>
    //     <DepthOfField
    //       focusDistance={0.01} // distance from camera to focus point, 0-1 normalized
    //       focalLength={0.05} // depth of the in-focus zone, lower = shallower
    //       bokehScale={10} // size of the blur/bokeh, higher = more blur
    //       height={700} // resolution of the effect
    //     />

    //     <Bloom
    //       intensity={0.1}
    //       luminanceThreshold={0.5}
    //       luminanceSmoothing={0.9}
    //       blendFunction={BlendFunction.ADD}
    //     />
    //     <Vignette
    //       offset={0.1}
    //       darkness={0.6}
    //       blendFunction={BlendFunction.NORMAL}
    //     />
    //   </EffectComposer>
    // </Canvas>
  )
}

function TransmissionMesh({
  geometry,
  position,
  rotation,
  scale,
  speedX,
  speedY,
  speedZ,
  offset,
}) {
  const ref = useRef()
  const matRef = useRef()

  const controls = useControls('Transmission Material', {
    color: '#00CC9B',
    transmission: { value: 1, min: 0, max: 1, step: 0.01 },
    opacity: { value: 0.9, min: 0, max: 1, step: 0.01 },
    metalness: { value: 0, min: 0, max: 1, step: 0.01 },
    roughness: { value: 0.1, min: 0, max: 1, step: 0.01 },
    ior: { value: 1.8, min: 1, max: 3, step: 0.01 },
    thickness: { value: 2, min: 0, max: 10, step: 0.01 },
    attenuationColor: '#00CC9B',
    attenuationDistance: { value: 1.5, min: 0, max: 10, step: 0.01 },
    chromaticAberration: { value: 0.08, min: 0, max: 0.5, step: 0.01 },
    anisotropicBlur: { value: 0.3, min: 0, max: 1, step: 0.01 },
    envMapIntensity: { value: 0.8, min: 0, max: 3, step: 0.01 },
    backside: true,
    backsideThickness: { value: 1, min: 0, max: 5, step: 0.01 },
    samples: { value: 6, min: 1, max: 64, step: 1 },
    resolution: { value: 256, options: [128, 256, 512, 1024, 2048] },
  })

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()
    ref.current.rotation.x += speedX * 0.01
    ref.current.rotation.y += speedY * 0.01
    ref.current.rotation.z += speedZ * 0.01

    const colorT = (Math.sin(t * 0.5) + 1) / 2
    lerpedColor.lerpColors(colorA, colorB, colorT)
    if (matRef.current) {
      matRef.current.color = lerpedColor.clone()
      matRef.current.attenuationColor = lerpedColor.clone()
    }
  })

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      position={[position.x, position.y, position.z]}
      rotation={[rotation.x, rotation.y, rotation.z]}
      scale={[scale.x, scale.y, scale.z]}
    >
      <MeshTransmissionMaterial
        ref={matRef}
        transmission={controls.transmission}
        thickness={controls.thickness}
        ior={controls.ior}
        roughness={controls.roughness}
        metalness={controls.metalness}
        color={controls.color}
        attenuationColor={controls.attenuationColor}
        attenuationDistance={controls.attenuationDistance}
        specularIntensity={controls.specularIntensity}
        specularColor={controls.specularColor}
        envMapIntensity={controls.envMapIntensity}
        chromaticAberration={controls.chromaticAberration}
        samples={controls.samples}
        resolution={controls.resolution}
        backside={controls.backside}
        backsideThickness={1}
        depthWrite={false}
        transparent={true}
        opacity={controls.opacity}
        side={THREE.FrontSide}
      />
    </mesh>
  )
}

function GlassModel() {
  const { scene } = useGLTF('/A_COIN_MULTI_v3.glb')
  const groupRef = useRef()

  const meshes = useMemo(() => {
    const extracted = []
    scene.traverse((child) => {
      if (child.isMesh) {
        child.geometry = mergeVertices(child.geometry)
        child.geometry.computeVertexNormals()

        extracted.push({
          uuid: child.uuid,
          geometry: child.geometry,
          position: child.position.clone(),
          rotation: child.rotation.clone(),
          scale: child.scale.clone(),
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: (Math.random() - 0.5) * 0.5,
          speedZ: (Math.random() - 0.5) * 0.5,
          offset: Math.random() * Math.PI * 2,
        })
      }
    })
    return extracted
  }, [scene])

  useFrame(({ mouse }) => {
    if (!groupRef.current) return

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      mouse.x * 0.8,
      0.05,
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      mouse.y * 0.5,
      0.05,
    )
  })

  return (
    <group ref={groupRef} rotation={[0, Math.PI * 0.5, Math.PI * 0.2]}>
      {meshes.map((m) => (
        <TransmissionMesh
          key={m.uuid}
          geometry={m.geometry}
          position={m.position}
          rotation={m.rotation}
          scale={m.scale}
          speedX={m.speedX}
          speedY={m.speedY}
          speedZ={m.speedZ}
          offset={m.offset}
        />
      ))}
    </group>
  )
}
