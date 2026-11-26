"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  Box3, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  OrthographicCamera, PMREMGenerator, Shape, SRGBColorSpace, Vector3,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cabinetAssets, fillerObjects, primaryObjects } from "./hero-scene-config";

type SceneProps = {
  active: boolean;
  onReady: () => void;
  onUnavailable: () => void;
};

const width = 7.48;
const depth = 3.96;
const lid = 3.54;
const base = -0.51;
const frame = "#b5a3b2";
const artBackground = new Color("#302732");
const positions = [-1, 1] as const;

function CameraAndLight({ onUnavailable }: Pick<SceneProps, "onUnavailable">) {
  const { camera, gl, scene, size, invalidate } = useThree();
  const compact = size.width / Math.max(1, size.height) < 1.22;

  useLayoutEffect(() => {
    if (!(camera instanceof OrthographicCamera) || size.width <= 0 || size.height <= 0) return;
    camera.position.set(compact ? 4.6 : 5.7, compact ? 4.6 : 4.65, 13);
    camera.lookAt(0, 1.36, 0);
    camera.updateMatrixWorld();
    const bounds = new Box3();
    for (const x of positions) for (const z of positions) for (const y of [base - 0.06, lid + 0.11]) {
      bounds.expandByPoint(new Vector3(x * (width / 2 + 0.13), y, z * (depth / 2 + 0.13))
        .applyMatrix4(camera.matrixWorldInverse));
    }
    const aspect = size.width / size.height;
    const span = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const half = Math.max(span.y, span.x / aspect) / (compact ? 1.87 : 1.84);
    camera.left = center.x - half * aspect;
    camera.right = center.x + half * aspect;
    camera.top = center.y + half;
    camera.bottom = center.y - half;
    camera.updateProjectionMatrix();
    gl.transmissionResolutionScale = compact ? 0.48 : 0.70;
    invalidate();
  }, [camera, compact, gl, invalidate, size.height, size.width]);

  useLayoutEffect(() => {
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const reflection = generator.fromScene(room, 0.032);
    room.dispose();
    generator.dispose();
    scene.environment = reflection.texture;
    scene.environmentIntensity = 0.54;
    const canvas = gl.domElement;
    const lost = () => {
      console.warn("The Dream Bin lost its WebGL context; showing its still.");
      onUnavailable();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      scene.environment = null;
      reflection.dispose();
    };
  }, [gl, onUnavailable, scene]);

  return (
    <>
      <hemisphereLight args={["#fff1e6", "#9a81ad", 1.05]} />
      <directionalLight position={[-3.4, 7, 4.8]} color="#fff0dc" intensity={1.95}
        castShadow shadow-mapSize={[compact ? 512 : 1024, compact ? 512 : 1024]}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}
        shadow-camera-near={1} shadow-camera-far={18} shadow-normalBias={0.035} shadow-bias={-0.0004} />
      <directionalLight position={[4, 2.8, -3]} color="#b3c7f6" intensity={1.62} />
      <pointLight position={[-3.1, 2.4, -0.7]} color="#ffc4ba" intensity={9.5} distance={8} decay={2} />
    </>
  );
}

const railFinish = () => <meshStandardMaterial color={frame} roughness={0.4} metalness={0.22} />;

function Acrylic({ panel }: { panel: "front" | "right" | "top" }) {
  const [x, y, z, pitch, yaw, w, h, opacity] = panel === "right"
    ? [width / 2 + 0.009, lid / 2, 0, 0, Math.PI / 2, depth, lid, 0.088]
    : panel === "top"
      ? [0, lid + 0.016, 0, -Math.PI / 2, 0, width, depth, 0.088]
      : [0, lid / 2, depth / 2 + 0.013, 0, 0, width, lid, 0.028];
  return (
    <mesh position={[x, y, z]} rotation={[pitch, yaw, 0]} renderOrder={3}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color="#e6ddfb" transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Glints() {
  return (
    <group position={[0, 0, depth / 2 + 0.025]}>
      {[
        { x: 3.15, y: 2.62, height: 1.01, opacity: 0.15, w: 0.055 },
        { x: 3.36, y: 2.48, height: 0.81, opacity: 0.065, w: 0.115 },
        { x: -3.47, y: 2.94, height: 0.61, opacity: 0.12, w: 0.035 },
      ].map(({ x, y, height, opacity, w }) => (
        <mesh key={x} position={[x, y, 0]} rotation={[0, 0, -0.26]} renderOrder={4}>
          <planeGeometry args={[w, height]} />
          <meshBasicMaterial color="#fff6f0" transparent opacity={opacity} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function useArtTexture(draw: (context: CanvasRenderingContext2D) => void, width: number, height: number) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The Dream Bin could not initialize a 2D texture.");
    draw(context);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [draw, height, width]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function drawPlaque(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#e4cdbc";
  ctx.fillRect(0, 0, 768, 108);
  ctx.fillStyle = "#342b32";
  ctx.fillRect(0, 0, 105, 108);
  ctx.fillStyle = "#f5e7d6";
  ctx.font = "36px monospace";
  ctx.fillText("01", 29, 67);
  ctx.fillStyle = "#45343d";
  ctx.font = "42px Georgia";
  ctx.fillText("THE DREAM BIN", 130, 69);
  ctx.strokeStyle = "#8b7176";
  ctx.beginPath();
  ctx.moveTo(492, 29);
  ctx.lineTo(492, 80);
  ctx.stroke();
  ctx.font = "25px monospace";
  ctx.fillText("MARGIN / 09", 524, 65);
}

function drawBack(ctx: CanvasRenderingContext2D) {
  const color = ctx.createLinearGradient(0, 0, 768, 410);
  color.addColorStop(0, "#c6a1af");
  color.addColorStop(0.54, "#9b86a3");
  color.addColorStop(1, "#665d7f");
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 768, 410);
  ctx.strokeStyle = "#f8e5e75c";
  ctx.lineWidth = 1;
  ctx.strokeRect(29, 24, 710, 362);
  ctx.beginPath();
  ctx.moveTo(29, 92);
  ctx.lineTo(739, 92);
  ctx.stroke();
  ctx.fillStyle = "#53465b";
  ctx.font = "22px monospace";
  ctx.fillText("MARGIN  /  STORAGE NO. 01", 49, 64);
  for (let i = 0; i < 11; i += 1) {
    ctx.fillRect(631 + i * 7.5, 48, i % 3 === 0 ? 3 : 1, 16);
  }
}

function Cabinet() {
  const plaque = useArtTexture(drawPlaque, 768, 108);
  const backdrop = useArtTexture(drawBack, 768, 410);

  return (
    <group>
      <mesh position={[0, -0.28, 0]}>
        <boxGeometry args={[width + 0.18, 0.43, depth + 0.16]} />
        <meshStandardMaterial color="#a487a0" roughness={0.54} metalness={0.16} />
      </mesh>
      <mesh position={[0, -0.055, 0]} receiveShadow>
        <boxGeometry args={[width, 0.11, depth]} />
        <meshStandardMaterial color="#bd9daf" roughness={0.72} />
      </mesh>
      <mesh position={[0, lid / 2, -depth / 2]}>
        <planeGeometry args={[width, lid]} />
        <meshBasicMaterial map={backdrop} toneMapped={false} />
      </mesh>
      <mesh position={[-width / 2, lid / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, lid]} />
        <meshStandardMaterial color="#b6a0b9" roughness={0.9} side={DoubleSide} />
      </mesh>
      {positions.map((x) => (
        <mesh key={x} position={[x * width / 2, lid, 0]}>
          <boxGeometry args={[0.07, 0.091, depth + 0.08]} />
          {railFinish()}
        </mesh>
      ))}
      {positions.map((x) => positions.map((z) => (
        <mesh key={`${x}:${z}`} position={[x * width / 2, lid / 2, z * depth / 2]}>
          <boxGeometry args={[0.045, lid, 0.045]} />
          {railFinish()}
        </mesh>
      )))}
      {positions.map((z) => (
        <group key={z} position={[0, 0, z * depth / 2]}>
          <mesh position={[0, lid, 0]}>
            <boxGeometry args={[width + 0.1, 0.091, 0.07]} />
            {railFinish()}
          </mesh>
          <mesh position={[0, -0.015, 0.038]}>
            <boxGeometry args={[width + 0.12, 0.047, 0.048]} />
            <meshStandardMaterial color="#efe1d9" roughness={0.52} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, lid - 0.052, depth / 2 - 0.035]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[width - 0.16, 0.031, 0.052]} />
        <meshBasicMaterial color="#fff2db" toneMapped={false} />
      </mesh>
      <mesh position={[-1.88, -0.275, depth / 2 + 0.084]}>
        <planeGeometry args={[2.55, 0.359]} />
        <meshBasicMaterial map={plaque} toneMapped={false} />
      </mesh>
      <Acrylic panel="front" />
      <Acrylic panel="right" />
      <Acrylic panel="top" />
      <Glints />
    </group>
  );
}

function arrange(source: Group, spec: (typeof primaryObjects)[number]) {
  const group = new Group();
  const model = source.clone(true);
  group.name = spec.id;
  group.userData.role = "primary";
  const bounds = new Box3().setFromObject(model, true);
  const scale = spec.size / Math.max(...bounds.getSize(new Vector3()).toArray());
  model.position.sub(bounds.getCenter(new Vector3()));
  group.add(model);
  group.scale.setScalar(scale);
  const [pitch, yaw, roll] = spec.rotation;
  group.rotation.set(pitch, yaw, roll);
  const materials: MeshStandardMaterial[] = [];

  for (const part of model.getObjectsByProperty("isMesh", true)) {
    if (!(part instanceof Mesh)) continue;
    const original = part.material;
    if (!(original instanceof MeshStandardMaterial)) continue;
    const material = original.clone();
    switch (spec.id) {
      case "blob": material.color.set("#d77c74"); material.roughness = 0.51; break;
      case "loop": material.color.set("#bbc9df"); material.roughness = 0.27; material.metalness = 0.91; break;
      case "fold": material.color.set("#f0dbab"); material.roughness = 0.88; break;
      case "jelly":
        if (material instanceof MeshPhysicalMaterial) {
          material.color.set("#ded1f4");
          material.transmission = 0.84;
          material.roughness = 0.13;
          material.ior = 1.42;
          material.thickness = 0.54;
          material.attenuationColor.set("#aa85d4");
          material.attenuationDistance = 2.5;
        }
        part.castShadow = spec.id !== "jelly";
        part.receiveShadow = true;
        break;
    }
    part.material = material;
    materials.push(material);
  }
  const bottom = new Box3().setFromObject(group, true).min.y;
  group.position.set(spec.x, -bottom + spec.lift, spec.z);
  return { group, materials };
}

function PrimaryObjects() {
  const sources = useLoader(GLTFLoader, [...cabinetAssets]);
  const arranged = useMemo(
    () => primaryObjects.map((spec, i) => arrange(sources[i].scene, spec)),
    [sources],
  );
  useEffect(() => () => {
    arranged.forEach(({ materials }) => materials.forEach((material) => material.dispose()));
  }, [arranged]);
  return arranged.map(({ group }) => <primitive key={group.name} object={group} />);
}

function Filler({ spec }: { spec: (typeof fillerObjects)[number] }) {
  const root = useRef<Group>(null);
  useLayoutEffect(() => {
    if (!root.current) return;
    root.current.position.set(spec.x, 0, spec.z);
    const bottom = new Box3().setFromObject(root.current, true).min.y;
    root.current.position.y = -bottom + 0.011;
  }, [spec]);
  const shape = useMemo(() => {
    const result = new Shape();
    for (let index = 0; index < 10; index += 1) {
      const radius = index % 2 === 0 ? 0.45 : 0.22;
      const angle = Math.PI / 2 + index * Math.PI / 5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (index === 0) result.moveTo(x, y);
      else result.lineTo(x, y);
    }
    result.closePath();
    return result;
  }, []);
  return (
    <group ref={root} name={spec.id} rotation={spec.rotation}>
      {spec.id === "capsule" && (
        <>
          <mesh castShadow>
            <capsuleGeometry args={[0.31, 0.46, 8, 24]} />
            <meshPhysicalMaterial color="#e0b57d" roughness={0.41} clearcoat={0.18} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.302, 0.014, 8, 32]} />
            <meshStandardMaterial color="#9b6b63" roughness={0.48} />
          </mesh>
        </>
      )}
      {spec.id === "bead" && (
        <mesh rotation={[1.21, 0, 0]} castShadow>
          <torusGeometry args={[0.27, 0.115, 14, 30]} />
          <meshPhysicalMaterial color="#a7cac3" roughness={0.23} clearcoat={0.65} />
        </mesh>
      )}
      {spec.id === "tag" && (
        <>
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.45, 0.071]} />
            <meshStandardMaterial color="#e1c9b2" roughness={0.76} />
          </mesh>
          {[0, 1, 2].map((mark) => (
            <mesh key={mark} position={[-0.06, (mark - 1) * 0.084, 0.04]}>
              <planeGeometry args={[0.37 + mark * 0.076, 0.012]} />
              <meshBasicMaterial color="#705d64" />
            </mesh>
          ))}
          <mesh position={[-0.34, 0.02, 0.044]}>
            <torusGeometry args={[0.042, 0.009, 6, 14]} />
            <meshStandardMaterial color="#8f6376" metalness={0.54} roughness={0.46} />
          </mesh>
        </>
      )}
      {spec.id === "star" && (
        <mesh castShadow>
          <extrudeGeometry args={[shape, { depth: 0.135, bevelThickness: 0.037, bevelSize: 0.028, bevelSegments: 2, steps: 1 }]} />
          <meshStandardMaterial color="#bb9fbf" roughness={0.82} />
        </mesh>
      )}
    </group>
  );
}

const shadows = [
  [-0.55, 0.26, 2.72, 1.62, 0.29], [-2.22, -0.66, 2.43, 1.62, 0.22],
  [1.58, -0.19, 2.26, 1.38, 0.48], [0.4, 1.12, 1.97, 0.95, 0.27],
  [-2.48, 1.15, 1.15, 0.88, 0.23], [2.53, 0.92, 0.81, 0.78, 0.29],
  [1.22, 1.25, 1.04, 0.69, 0.16], [-1.56, 1.27, 0.92, 0.80, 0.17],
] as const;

function drawShadow(ctx: CanvasRenderingContext2D) {
  const falloff = ctx.createRadialGradient(64, 64, 9, 64, 64, 63);
  falloff.addColorStop(0, "#302335");
  falloff.addColorStop(0.49, "#392a42b0");
  falloff.addColorStop(1, "#392a4200");
  ctx.fillStyle = falloff;
  ctx.fillRect(0, 0, 128, 128);
}

function ContactShadows() {
  const texture = useArtTexture(drawShadow, 128, 128);
  return shadows.map(([x, z, w, h, opacity]) => (
    <mesh key={x} position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  ));
}

function FirstFrame({ onReady }: Pick<SceneProps, "onReady">) {
  const painted = useRef(false);
  useFrame(() => {
    if (!painted.current) {
      painted.current = true;
      onReady();
    }
  });
  return null;
}

export default function HeroScene({ active, onReady, onUnavailable }: SceneProps) {
  return (
    <Canvas orthographic shadows camera={{ near: 0.1, far: 60, manual: true }}
      dpr={[1, 1.45]} frameloop={active ? "demand" : "never"}
      gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}>
      <color attach="background" args={[artBackground]} />
      <CameraAndLight onUnavailable={onUnavailable} />
      <Suspense fallback={null}>
        <Cabinet />
        <ContactShadows />
        <PrimaryObjects />
        {fillerObjects.map((spec) => <Filler key={spec.id} spec={spec} />)}
        <FirstFrame onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
