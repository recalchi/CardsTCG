import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
export default function Card3D({ src, reduceMotion, label, lang = "pt" }) {
  const host = useRef(null),
    flip = useRef(null),
    [flipped, setFlipped] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let renderer,
      controls,
      frame,
      dead = false,
      texture;
    const el = host.current;
    if (!el) return;
    setFailed(false);
    setFlipped(false);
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
      const backTexture = new THREE.CanvasTexture(backCanvas);
      backTexture.colorSpace = THREE.SRGBColorSpace;
      const backing = new Image(),
        logo = new Image();
      const paintBack = () => {
        if (dead) return;
        ctx.fillStyle = "#101020";
        ctx.fillRect(0, 0, 420, 614);
        if (backing.complete && backing.naturalWidth)
          ctx.drawImage(backing, 0, 0, 420, 614);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "left";
        ctx.font = "bold 17px Arial";
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 4;
        ctx.fillText("KONAMI", 25, 37);
        if (logo.complete && logo.naturalWidth)
          ctx.drawImage(
            logo,
            245,
            535,
            150,
            (150 * logo.naturalHeight) / logo.naturalWidth,
          );
        ctx.globalAlpha = 0.7;
        ctx.font = "10px Arial";
        ctx.fillText("DUEL ATLAS", 25, 591);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        backTexture.needsUpdate = true;
      };
      backing.onload = paintBack;
      logo.onload = paintBack;
      backing.src = "/card-back.jpg";
      logo.src = "/yugioh-logo.png";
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
      const sealGeometry = new THREE.PlaneGeometry(0.067, 0.067);
      const sealMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xd7ba70,
        metalness: 1,
        roughness: 0.2,
        iridescence: 1,
        iridescenceIOR: 1.5,
      });
      const seal = new THREE.Mesh(sealGeometry, sealMaterial);
      seal.position.set(0.965, -1.445, 0.019);
      mesh.add(seal);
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
      let showingBack = false;
      flip.current = () => {
        showingBack = !showingBack;
        controls.autoRotate = false;
        camera.position.set(0, 0.1, showingBack ? -7 : 7);
        camera.lookAt(0, 0, 0);
        controls.update();
        setFlipped(showingBack);
      };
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
        flip.current = null;
        cancelAnimationFrame(frame);
        obs.disconnect();
        controls.dispose();
        geometry.dispose();
        sealGeometry.dispose();
        sealMaterial.dispose();
        backing.onload = null;
        logo.onload = null;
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
      {!failed && (
        <button className="flip-card" onClick={() => flip.current?.()}>
          {lang === "pt"
            ? flipped
              ? "Ver frente"
              : "Ver verso"
            : flipped
              ? "View front"
              : "View back"}
        </button>
      )}
      {failed && (
        <div className="three-fallback">
          <img src={src} alt={label} />
          <p>3D indisponível / 3D unavailable</p>
        </div>
      )}
    </div>
  );
}
