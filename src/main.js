import * as THREE from 'three'
import gsap from 'gsap'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { setupAnimations } from './animate.js'

const canvas = document.getElementById('scene')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.85
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2(0x05070b, 0.08)

const pmremGenerator = new THREE.PMREMGenerator(renderer)
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.4

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)

// ---------------------------------------------------------------- materials
const shellMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xc9d0d8, roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12,
})
const graphiteMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.45, metalness: 0.85 })
const rubberMaterial = new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 0.9, metalness: 0 })
const visorMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x020305, roughness: 0.04, metalness: 0.9, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6,
})
const eyeMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x38e8ff).multiplyScalar(3) })
const coreMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x38e8ff).multiplyScalar(2.2) })
const beaconMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff7a2b).multiplyScalar(3) })

function addMesh(parent, geometry, material, position = [0, 0, 0], castShadow = true) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  mesh.castShadow = castShadow
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

// ---------------------------------------------------------------- robot
function buildHead() {
  const head = new THREE.Group()

  addMesh(head, new RoundedBoxGeometry(1.6, 1.25, 1.35, 8, 0.4), shellMaterial)
  addMesh(head, new RoundedBoxGeometry(1.34, 0.76, 0.3, 8, 0.28), visorMaterial, [0, 0.02, 0.58])

  // Eyes sit in their own group so they can slide around the visor independently of the head.
  const eyes = new THREE.Group()
  eyes.position.set(0, 0.02, 0.74)
  const eyeGeometry = new THREE.CapsuleGeometry(0.075, 0.16, 6, 16)
  const leftEye = addMesh(eyes, eyeGeometry, eyeMaterial, [-0.3, 0, 0], false)
  const rightEye = addMesh(eyes, eyeGeometry, eyeMaterial, [0.3, 0, 0], false)
  head.add(eyes)

  // Ear pods
  const podGeometry = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 40)
  podGeometry.rotateZ(Math.PI / 2)
  for (const side of [-1, 1]) {
    addMesh(head, podGeometry, graphiteMaterial, [side * 0.86, 0, 0])
    const glow = addMesh(head, new THREE.TorusGeometry(0.17, 0.018, 12, 48), coreMaterial, [side * 0.97, 0, 0], false)
    glow.rotation.y = Math.PI / 2
  }

  // Antenna with blinking beacon
  addMesh(head, new THREE.CylinderGeometry(0.025, 0.035, 0.5, 16), graphiteMaterial, [0.4, 0.82, -0.1])
  const beacon = addMesh(head, new THREE.SphereGeometry(0.07, 24, 16), beaconMaterial, [0.4, 1.1, -0.1], false)

  return { head, eyes, leftEye, rightEye, beacon }
}

function buildTorso() {
  const torso = new THREE.Group()

  addMesh(torso, new RoundedBoxGeometry(2.2, 1.9, 1.3, 8, 0.5), shellMaterial, [0, -2.0, 0])
  addMesh(torso, new RoundedBoxGeometry(1.3, 0.9, 0.1, 4, 0.04), graphiteMaterial, [0, -1.9, 0.62])
  addMesh(torso, new THREE.TorusGeometry(0.24, 0.03, 16, 64), coreMaterial, [0, -1.9, 0.69], false)
  addMesh(torso, new THREE.CircleGeometry(0.12, 32), coreMaterial, [0, -1.9, 0.675], false)

  // Shoulders with dark joint collars
  for (const side of [-1, 1]) {
    addMesh(torso, new THREE.SphereGeometry(0.5, 48, 32), shellMaterial, [side * 1.5, -1.45, 0])
    const collar = addMesh(torso, new THREE.CylinderGeometry(0.36, 0.36, 0.3, 40), graphiteMaterial, [side * 1.18, -1.45, 0])
    collar.rotation.z = Math.PI / 2
  }

  // Base plate so the torso doesn't look buried in the floor
  addMesh(torso, new THREE.CylinderGeometry(1.0, 1.15, 0.25, 48), graphiteMaterial, [0, -3.08, 0])

  // Neck: stacked rubber/metal rings
  for (let ring = 0; ring < 4; ring++) {
    const material = ring % 2 === 0 ? rubberMaterial : graphiteMaterial
    addMesh(torso, new THREE.CylinderGeometry(0.34, 0.34, 0.14, 32), material, [0, -0.98 + ring * 0.16, 0])
  }

  return torso
}

const robotRig = new THREE.Group()
const robotBody = new THREE.Group()
const { head, eyes, leftEye, rightEye, beacon } = buildHead()
const headPivot = new THREE.Group()
headPivot.position.set(0, -0.55, 0)
head.position.set(0, 0.55, 0)
headPivot.add(head)
robotBody.add(buildTorso(), headPivot)
robotRig.add(robotBody)
scene.add(robotRig)

// ---------------------------------------------------------------- stage
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(14, 96),
  new THREE.MeshStandardMaterial({ color: 0x07090d, roughness: 0.6, metalness: 0.4, envMapIntensity: 0.2 }),
)
floor.rotation.x = -Math.PI / 2
floor.position.y = -3.2
floor.receiveShadow = true
scene.add(floor)

const floorRing = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.14, 128), coreMaterial)
floorRing.rotation.x = -Math.PI / 2
floorRing.position.y = -3.19
scene.add(floorRing)

// ---------------------------------------------------------------- lights
scene.add(new THREE.HemisphereLight(0x8fb8ff, 0x0a0d12, 0.35))

const keyLight = new THREE.SpotLight(0xffffff, 45, 30, 0.5, 0.7, 1.4)
keyLight.position.set(-4, 5, 6)
keyLight.target.position.set(0, -1, 0)
keyLight.castShadow = true
keyLight.shadow.mapSize.set(1024, 1024)
keyLight.shadow.bias = -0.0004
keyLight.shadow.radius = 6
scene.add(keyLight, keyLight.target)

const cyanRim = new THREE.PointLight(0x38e8ff, 22, 20, 1.8)
cyanRim.position.set(4, 3, -4)
const orangeRim = new THREE.PointLight(0xff7a2b, 14, 20, 1.8)
orangeRim.position.set(-5, 3, -4)
scene.add(cyanRim, orangeRim)

// ---------------------------------------------------------------- particles
const particleCount = 220
const particlePositions = new Float32Array(particleCount * 3)
for (let index = 0; index < particleCount; index++) {
  particlePositions[index * 3] = (Math.random() - 0.5) * 18
  particlePositions[index * 3 + 1] = Math.random() * 9 - 3
  particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 12 - 2
}
const particleGeometry = new THREE.BufferGeometry()
particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
const particles = new THREE.Points(
  particleGeometry,
  new THREE.PointsMaterial({ color: 0x7fe9ff, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }),
)
scene.add(particles)

// ---------------------------------------------------------------- post-processing
const composerTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
const composer = new EffectComposer(renderer, composerTarget)
composer.addPass(new RenderPass(scene, camera))
const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.5, 1.0)
composer.addPass(bloomPass)
composer.addPass(new OutputPass())

// ---------------------------------------------------------------- responsive layout
function layoutForViewport() {
  const width = window.innerWidth
  const height = window.innerHeight
  const aspect = width / height
  const isPortrait = aspect < 1

  renderer.setSize(width, height, false)
  composer.setSize(width, height)
  camera.aspect = aspect

  // Landscape: robot sits right of the text. Portrait: robot sits above the text, pulled back to fit the width.
  const fitDistance = Math.max(11.5, 8.4 / aspect)
  camera.position.set(0, 0.2, fitDistance)
  robotRig.position.set(isPortrait ? 0 : Math.min(3, aspect * 1.5), isPortrait ? 1.2 : 0, 0)
  floor.position.x = robotRig.position.x
  floorRing.position.x = robotRig.position.x
  camera.lookAt(0, -1.1, 0)
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', layoutForViewport)
layoutForViewport()

// ---------------------------------------------------------------- scroll
let scrollProgress = 0

function updateScrollProgress() {
  scrollProgress = Math.min(window.scrollY / window.innerHeight, 1)
  canvas.style.opacity = String(1 - 0.8 * scrollProgress)
}
window.addEventListener('scroll', updateScrollProgress, { passive: true })
updateScrollProgress()

// ---------------------------------------------------------------- pointer
const pointer = new THREE.Vector2(0, 0) // normalised device coordinates, -1..1
const smoothedPointer = new THREE.Vector2(0, 0) // drives the camera parallax
const centerOfScreen = new THREE.Vector2(0, 0)
const pointerRay = new THREE.Raycaster()
const lookPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const cursorWorldPoint = new THREE.Vector3()
const headWorldPosition = new THREE.Vector3()
const lookDistance = 8 // virtual depth of the cursor in front of the head; larger means gentler turns
const gaze = { yaw: 0, pitch: 0, eyeX: 0, eyeY: 0 }
const nodOffset = { pitch: 0 }
const introSpin = { yaw: -1.2 }
let lastPointerTime = -Infinity

function trackPointer(event) {
  pointer.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1))
  lastPointerTime = performance.now()
}
window.addEventListener('pointermove', trackPointer, { passive: true })
window.addEventListener('pointerdown', trackPointer, { passive: true })
// Cursor left the window: stop staring at the last position and go back to idle wandering.
document.documentElement.addEventListener('mouseleave', () => { lastPointerTime = -Infinity })

// Clicking / tapping makes the robot blink and nod.
window.addEventListener('pointerdown', () => {
  gsap.timeline()
    .to(nodOffset, { pitch: 0.18, duration: 0.12, ease: 'power2.out' })
    .to(nodOffset, { pitch: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' })
  blink()
})

function blink() {
  gsap.timeline()
    .to([leftEye.scale, rightEye.scale], { y: 0.05, duration: 0.07, ease: 'power2.in' })
    .to([leftEye.scale, rightEye.scale], { y: 1, duration: 0.12, ease: 'power2.out' })
}

function scheduleBlink() {
  gsap.delayedCall(2.5 + Math.random() * 3.5, () => {
    blink()
    scheduleBlink()
  })
}
if (!prefersReducedMotion) scheduleBlink()

// ---------------------------------------------------------------- intro
gsap.set('[data-reveal]', { opacity: 0, y: 24 })
gsap.to('[data-reveal]', { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.3 })
gsap.from(robotRig.position, { y: robotRig.position.y - 1.5, duration: 1.6, ease: 'power3.out' })
gsap.to(introSpin, { yaw: 0, duration: 2, ease: 'power3.out' })

// ---------------------------------------------------------------- loop
const clock = new THREE.Clock()
const maxHeadYaw = 0.75
const maxHeadPitch = 0.35
const maxEyeTravel = 0.17

// Yaw and pitch (radians) the head needs to face the cursor, measured from the head itself rather than the screen centre.
function calculateAnglesToPointer() {
  head.getWorldPosition(headWorldPosition)
  lookPlane.constant = -headWorldPosition.z // measure the cursor on the head's own depth plane so a cursor over the head means 'look straight ahead'
  pointerRay.setFromCamera(pointer, camera)
  if (!pointerRay.ray.intersectPlane(lookPlane, cursorWorldPoint)) return { yaw: gaze.yaw, pitch: gaze.pitch }
  const offsetX = cursorWorldPoint.x - headWorldPosition.x
  const offsetY = cursorWorldPoint.y - headWorldPosition.y
  return { yaw: Math.atan2(offsetX, lookDistance), pitch: -Math.atan2(offsetY, Math.hypot(offsetX, lookDistance)) }
}

function renderFrame() {
  const deltaSeconds = Math.min(clock.getDelta(), 0.1)
  const elapsedSeconds = clock.elapsedTime
  const damping = 1 - Math.exp(-deltaSeconds * 4.5)

  // With no recent pointer input, wander gently so the robot never looks frozen.
  const isIdle = performance.now() - lastPointerTime > 4000
  let targetYaw = 0
  let targetPitch = 0
  if (isIdle) {
    if (!prefersReducedMotion) {
      targetYaw = Math.sin(elapsedSeconds * 0.4) * 0.45
      targetPitch = Math.sin(elapsedSeconds * 0.27) * 0.12
    }
  } else {
    const angles = calculateAnglesToPointer()
    targetYaw = angles.yaw
    targetPitch = angles.pitch
  }
  smoothedPointer.lerp(isIdle ? centerOfScreen : pointer, damping)

  // The head turns up to its limit; the eyes keep going further and react faster, so the gaze always lands on the cursor.
  gaze.yaw += (targetYaw - gaze.yaw) * damping
  gaze.pitch += (targetPitch - gaze.pitch) * damping
  gaze.eyeX += (THREE.MathUtils.clamp(targetYaw / 1.1, -1, 1) - gaze.eyeX) * damping * 1.8
  gaze.eyeY += (THREE.MathUtils.clamp(targetPitch / 0.5, -1, 1) - gaze.eyeY) * damping * 1.8

  const bodyYaw = gaze.yaw * 0.3 + scrollProgress * 1.1 + introSpin.yaw
  robotBody.rotation.y += (bodyYaw - robotBody.rotation.y) * damping * 0.6
  headPivot.rotation.y = THREE.MathUtils.clamp(gaze.yaw - robotBody.rotation.y, -maxHeadYaw, maxHeadYaw)
  headPivot.rotation.x = THREE.MathUtils.clamp(gaze.pitch, -maxHeadPitch, maxHeadPitch) + nodOffset.pitch
  eyes.position.x = gaze.eyeX * maxEyeTravel
  eyes.position.y = 0.02 + gaze.eyeY * maxEyeTravel * 0.5

  // Breathing + float
  const breath = prefersReducedMotion ? 0 : Math.sin(elapsedSeconds * 1.6)
  robotBody.position.y = breath * 0.04 + scrollProgress * 0.8
  headPivot.position.y = -0.55 + breath * 0.015

  // Beacon pulse, core flicker, floor ring pulse
  const pulse = 0.5 + 0.5 * Math.sin(elapsedSeconds * 3.2)
  beaconMaterial.color.setRGB(1, 0.48, 0.17).multiplyScalar(0.6 + pulse * 3)
  coreMaterial.color.setRGB(0.22, 0.91, 1).multiplyScalar(1.8 + Math.sin(elapsedSeconds * 2) * 0.4)

  // Camera parallax
  camera.position.x += (smoothedPointer.x * 0.7 - camera.position.x) * damping * 0.5
  camera.position.y += (0.2 + smoothedPointer.y * 0.35 - camera.position.y) * damping * 0.5
  camera.lookAt(0, -1.1, 0)

  if (!prefersReducedMotion) particles.rotation.y = elapsedSeconds * 0.015

  composer.render()
  requestAnimationFrame(renderFrame)
}
renderFrame()
setupAnimations()
