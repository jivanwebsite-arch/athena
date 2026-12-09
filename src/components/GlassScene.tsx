import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { prefersReducedMotion, isCoarsePointer } from '../lib/gsap'

/**
 * WebGL hero scene — a faceted glass crystal with a neon wireframe
 * shell, a violet core, drifting cyan particles, and mouse-reactive
 * rotation. Procedural environment only (no network assets).
 */
export default function GlassScene() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let raf = 0

    /* No WebGL (jsdom, locked-down devices) → CSS neon orbs carry the hero */
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth || 1, host.clientHeight || 1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      42,
      (host.clientWidth || 1) / (host.clientHeight || 1),
      0.1,
      60,
    )
    camera.position.set(0, 0, 6.4)

    /* Procedural environment for glass reflections */
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture

    /* Crystal */
    const crystalGeo = new THREE.IcosahedronGeometry(1.5, 0)
    const crystalMat = new THREE.MeshPhysicalMaterial({
      transmission: 1,
      thickness: 1.6,
      roughness: 0.08,
      ior: 1.45,
      metalness: 0,
      color: new THREE.Color('#f7e9d4'),
      iridescence: 0.7,
      iridescenceIOR: 1.3,
      envMapIntensity: 1.4,
      flatShading: true,
    })
    const crystal = new THREE.Mesh(crystalGeo, crystalMat)

    /* Neon wireframe shell */
    const shellGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.53, 0))
    const shellMat = new THREE.LineBasicMaterial({
      color: '#e8a33d',
      transparent: true,
      opacity: 0.45,
    })
    const shell = new THREE.LineSegments(shellGeo, shellMat)

    /* Violet core */
    const coreGeo = new THREE.IcosahedronGeometry(0.45, 1)
    const coreMat = new THREE.MeshBasicMaterial({
      color: '#45b0a8',
      transparent: true,
      opacity: 0.9,
    })
    const core = new THREE.Mesh(coreGeo, coreMat)

    const group = new THREE.Group()
    group.add(crystal, shell, core)
    group.position.set(1.45, 0.1, 0)
    scene.add(group)

    /* Drifting particles */
    const COUNT = 260
    const positions = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: '#f0c489',
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    /* Rim lights */
    const key = new THREE.DirectionalLight('#ffe3bd', 1.5)
    key.position.set(4, 6, 5)
    const rimV = new THREE.DirectionalLight('#45b0a8', 2.1)
    rimV.position.set(-5, -2, -4)
    const rimC = new THREE.DirectionalLight('#e8a33d', 1.5)
    rimC.position.set(5, -3, -2)
    scene.add(key, rimV, rimC)

    /* Pointer reactivity */
    const target = { x: 0, y: 0 }
    const pointer = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2
      target.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const fine = !isCoarsePointer()
    if (fine) window.addEventListener('pointermove', onMove, { passive: true })

    const reduced = prefersReducedMotion()

    /* Render only while visible */
    let visible = true
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
      },
      { threshold: 0 },
    )
    io.observe(host)

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const start = performance.now()
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!visible || document.hidden) return
      const t = now - start
      const dt = Math.min(0.05, (t - (tick as unknown as { last?: number }).last!) / 1000 || 0.016)
      ;(tick as unknown as { last?: number }).last = t

      pointer.x += (target.x - pointer.x) * 0.05
      pointer.y += (target.y - pointer.y) * 0.05

      group.rotation.y += dt * 0.11 + pointer.x * dt * 0.4
      group.rotation.x = Math.sin(t * 0.0004) * 0.18 + pointer.y * 0.28
      group.position.y = 0.1 + Math.sin(t * 0.0008) * 0.14
      core.rotation.y -= dt * 0.4
      particles.rotation.y += dt * 0.02

      renderer.render(scene, camera)
    }

    if (reduced) {
      renderer.render(scene, camera)
    } else {
      raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      crystalGeo.dispose()
      crystalMat.dispose()
      shellGeo.dispose()
      shellMat.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      envRT.texture.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={hostRef} className="hero__canvas" aria-hidden="true" />
}
