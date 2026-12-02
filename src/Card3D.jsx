import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
export default function Card3D({ src, reduceMotion, label }) {
  const host = useRef(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let renderer,
      controls,
      frame,
      dead = false,
      texture;
    const el = host.current;
    if (!el) return;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      renderer.domElement.setAttribute("aria-label", label);
      renderer.domElement.setAttribute("role", "img");
      const scene = new THREE.Scene(),
        camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.set(0, 0.1, 7);
      scene.add(new THREE.AmbientLight(0xffffff, 2.4));
      const key = new THREE.DirectionalLight(0xe0dcff, 4);
      key.position.set(3, 4, 5);
      scene.add(key);
      const rim = new THREE.PointLight(0xa776ff, 20, 20);
      rim.position.set(-3, 1, 2);
      scene.add(rim);
      const edge = new THREE.MeshStandardMaterial({
        color: 0xc5a36c,
        metalness: 0.6,
        roughness: 0.3,
      });
      const backCanvas = document.createElement("canvas");
      backCanvas.width = 420;
      backCanvas.height = 614;
      const ctx = backCanvas.getContext("2d");
      ctx.fillStyle = "#101020";
      ctx.fillRect(0, 0, 420, 614);
      ctx.strokeStyle = "#c7ff36";
      ctx.lineWidth = 4;
      for (let n = 0; n < 6; n++) {
        ctx.strokeRect(24 + n * 13, 24 + n * 13, 372 - n * 26, 566 - n * 26);
      }
      ctx.fillStyle = "#c7ff36";
      ctx.textAlign = "center";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("DUEL ATLAS", 210, 310);
      const backTexture = new THREE.CanvasTexture(backCanvas);
      backTexture.colorSpace = THREE.SRGBColorSpace;
      const front = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.45,
        metalness: 0.08,
        clearcoat: 0.8,
        clearcoatRoughness: 0.15,
      });
      const back = new THREE.MeshStandardMaterial({
        map: backTexture,
        roughness: 0.5,
      });
      const geometry = new THREE.BoxGeometry(2.1, 3.07, 0.035);
      const mesh = new THREE.Mesh(geometry, [
        edge,
        edge,
        edge,
        edge,
        front,
        back,
      ]);
      scene.add(mesh);
      mesh.rotation.y = -0.17;
      if (src)
        new THREE.TextureLoader().load(
          src,
          (t) => {
            if (dead) {
              t.dispose();
              return;
            }
            texture = t;
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = Math.min(
              8,
              renderer.capabilities.getMaxAnisotropy(),
            );
            front.map = t;
            front.needsUpdate = true;
          },
          undefined,
          () => setFailed(true),
        );
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.minDistance = 4;
      controls.maxDistance = 10;
      controls.autoRotate = !reduceMotion;
      controls.autoRotateSpeed = 0.5;
      const resize = () => {
        const w = el.clientWidth,
          h = el.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const obs = new ResizeObserver(resize);
      obs.observe(el);
      resize();
      const draw = () => {
        frame = requestAnimationFrame(draw);
        controls.update();
        renderer.render(scene, camera);
      };
      draw();
      return () => {
        dead = true;
        cancelAnimationFrame(frame);
        obs.disconnect();
        controls.dispose();
        geometry.dispose();
        edge.dispose();
        front.dispose();
        back.dispose();
        texture?.dispose();
        backTexture.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    } catch {
      setFailed(true);
      renderer?.dispose();
      return () => {
        dead = true;
        cancelAnimationFrame(frame);
        controls?.dispose();
        el.replaceChildren();
      };
    }
  }, [src, reduceMotion, label]);
  return (
    <div className="three-stage" ref={host}>
      {failed && (
        <div className="three-fallback">
          <img src={src} alt={label} />
          <p>3D indisponível / 3D unavailable</p>
        </div>
      )}
    </div>
  );
}
