import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { DoubleSide, MathUtils, Vector2, Vector3, type Group, type Points } from "three";
import { exhibits, type ExhibitId, type GalleryLook } from "./exhibits";

type SceneProps = {
  look: RefObject<GalleryLook>;
  selected: ExhibitId | null;
  hovered: ExhibitId | null;
  active: boolean;
  light: boolean;
  reduced: boolean;
  invalidateRef: RefObject<(() => void) | null>;
  onHover: (id: ExhibitId | null) => void;
  onSelect: (id: ExhibitId) => void;
  onUnavailable: () => void;
};

const initialCamera: [number, number, number] = [0, 6.6, 9.7];
const bottleProfile = [
  [0, 0], [.32, 0], [.43, .08], [.45, .2], [.45, .66], [.41, .79],
  [.29, .91], [.16, .98], [.145, 1.21], [.2, 1.22], [.2, 1.29], [.14, 1.31]
].map(([radius, height]) => new Vector2(radius, height));
const flap = new Float32Array([-.55, .26, .07, 0, -.07, .10, .55, .26, .07]);
const dust = new Float32Array(Array.from({ length: 48 }, (_, index) => [
  Math.sin(index * 78.233) * 5.5,
  0.18 + (index * .427 % 1) * 3.9,
  Math.cos(index * 43.991) * 4.7
]).flat());

function CameraRig({ look, selected, active, reduced, invalidateRef, onUnavailable }: Pick<SceneProps,
  "look" | "selected" | "active" | "reduced" | "invalidateRef" | "onUnavailable">) {
  const { gl, invalidate } = useThree();
  const vectors = useRef({ aim: new Vector3(0, .75, -.65), destination: new Vector3(), target: new Vector3() });
  const initialized = useRef(false);
  const exhibit = exhibits.find(({ id }) => id === selected);

  useEffect(() => {
    const canvas = gl.domElement;
    function onContextLost(event: Event) {
      event.preventDefault();
      onUnavailable();
    }
    invalidateRef.current = invalidate;
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => {
      invalidateRef.current = null;
      canvas.removeEventListener("webglcontextlost", onContextLost);
    };
  }, [gl, invalidate, invalidateRef, onUnavailable]);

  useEffect(() => { if (active) invalidate(); }, [active, invalidate, reduced, selected]);

  useFrame(({ camera, size }, delta) => {
    const { aim, destination, target } = vectors.current;
    const aspect = size.width / Math.max(size.height, 1);
    if (exhibit) {
      const [x, , z] = exhibit.position;
      destination.set(x * .95, 2.18, z + (aspect < .95 ? 3.7 : 3.05));
      target.set(x, 1.43, z);
    } else {
      const { yaw, pitch, horizontal, vertical } = look.current;
      const angle = yaw + (reduced ? 0 : horizontal * .043);
      const distance = 10.35 * Math.max(1, Math.min(1.39, .98 / Math.max(.65, aspect)));
      target.set(0, .75, -.65);
      destination.set(
        Math.sin(angle) * distance,
        6.6 + pitch * 7 + (distance - 10.35) * .42 + (reduced ? 0 : vertical * .16),
        Math.cos(angle) * distance + target.z
      );
    }
    const blend = reduced || !initialized.current ? 1 : 1 - Math.exp(-6.5 * Math.min(delta, .05));
    camera.position.lerp(destination, blend);
    aim.lerp(target, blend);
    camera.lookAt(aim);
    initialized.current = true;
  });
  return null;
}

function MuseumRoom({ light, reduced }: { light: boolean; reduced: boolean }) {
  const motes = useRef<Points>(null);
  useFrame((_, delta) => {
    if (motes.current && !reduced) motes.current.rotation.y += Math.min(delta, .05) * .023;
  });
  return (
    <>
      <color attach="background" args={["#181b19"]} />
      <fog attach="fog" args={["#181b19", 14, 29]} />
      <hemisphereLight args={["#ead8bd", "#4f5d59", 1.23]} />
      <directionalLight position={[-1, 6, 6]} color="#e7eeec" intensity={1.12} />
      <pointLight position={[0, 4, -3.9]} color="#ffd4a0" intensity={36} distance={11} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -.04, .55]}>
        <planeGeometry args={[12.5, 12.3]} /><meshStandardMaterial color="#4c4940" roughness={.96} />
      </mesh>
      <mesh position={[0, 2.35, -5.6]}>
        <boxGeometry args={[12.5, 4.7, .25]} /><meshStandardMaterial color="#343f3e" roughness={.93} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 6.19, 2.35, -.68]}>
            <boxGeometry args={[.19, 4.7, 9.9]} /><meshStandardMaterial color="#2c3837" roughness={.96} />
          </mesh>
          <mesh position={[side * 3.93, 2.29, -5.43]}>
            <boxGeometry args={[3.4, 4.38, .085]} /><meshStandardMaterial color="#49514a" roughness={.86} />
          </mesh>
          <mesh position={[side * 1.16, 2.1, -5.37]}>
            <boxGeometry args={[.052, 4.2, .09]} /><meshStandardMaterial color="#a88c65" metalness={.45} roughness={.51} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.1, -5.44]}>
        <boxGeometry args={[2.24, 4.2, .075]} /><meshStandardMaterial color="#232a29" />
      </mesh>
      <mesh position={[0, 4.18, -5.28]}>
        <boxGeometry args={[2.3, .045, .055]} /><meshBasicMaterial color="#d9b884" />
      </mesh>
      {Array.from({ length: 9 }, (_, index) => (
        <mesh key={index} position={[(index - 4) * 1.25, -.033, .55]}>
          <boxGeometry args={[.012, .012, 12.28]} /><meshBasicMaterial color="#403f38" />
        </mesh>
      ))}
      <group position={[0, 0, -.72]}>
        <mesh position-y={.15}>
          <cylinderGeometry args={[1.17, 1.2, .3, 48]} /><meshStandardMaterial color="#2a302e" roughness={.78} />
        </mesh>
        <mesh position-y={.311} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[1.052, 1.069, 56]} /><meshStandardMaterial color="#a08763" metalness={.38} roughness={.65} />
        </mesh>
      </group>
      <points ref={motes}>
        <bufferGeometry drawRange={{ start: 0, count: light ? 18 : 48 }}>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#e8c6a4" size={.031} transparent opacity={.42} depthWrite={false} />
      </points>
    </>
  );
}

function Clock() {
  return (
    <group position-y={1.47}>
      <mesh position={[0, -.47, -.05]}>
        <boxGeometry args={[1.04, .15, .47]} /><meshStandardMaterial color="#654337" roughness={.72} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[.57, .57, .27, 48]} /><meshStandardMaterial color="#694638" roughness={.77} />
      </mesh>
      <mesh position-z={.15}>
        <circleGeometry args={[.493, 48]} /><meshStandardMaterial color="#352f22" roughness={.69} />
      </mesh>
      <mesh position-z={.177}>
        <torusGeometry args={[.508, .042, 10, 48]} /><meshStandardMaterial color="#b3824c" metalness={.51} roughness={.3} />
      </mesh>
      {Array.from({ length: 12 }, (_, index) => (
        <group key={index} rotation-z={index * Math.PI / 6}>
          <mesh position={[0, .401, .16]}>
            <boxGeometry args={[index === 0 ? .046 : .016, .087, .012]} />
            <meshStandardMaterial color={index === 0 ? "#ffd28a" : "#c49e6f"} />
          </mesh>
        </group>
      ))}
      <mesh position={[.05, 0, .169]} rotation-z={-.62}>
        <planeGeometry args={[.77, .024]} /><meshBasicMaterial color="#f5c581" transparent opacity={.67} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Letter() {
  return (
    <group position-y={1.43}>
      <mesh>
        <boxGeometry args={[1.39, .94, .69]} />
        <meshPhysicalMaterial color="#b1d1c9" transparent opacity={.14} depthWrite={false} roughness={.2} metalness={.08} />
      </mesh>
      <group rotation={[.18, -.18, -.14]} position-z={.07}>
        <mesh><boxGeometry args={[1.1, .58, .07]} /><meshStandardMaterial color="#cfad87" roughness={.94} /></mesh>
        <mesh>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[flap, 3]} /></bufferGeometry>
          <meshBasicMaterial color="#e5cba6" side={DoubleSide} />
        </mesh>
        <mesh position={[0, -.069, .106]}>
          <circleGeometry args={[.085, 20]} /><meshStandardMaterial color="#8d4742" roughness={.55} />
        </mesh>
      </group>
    </group>
  );
}

function Bottle({ light }: { light: boolean }) {
  return (
    <group position-y={.94}>
      <mesh position-y={.42} scale={[.36, .34, .36]}>
        <sphereGeometry args={[1, 22, 14]} />
        <meshStandardMaterial color="#f48568" emissive="#f45134" emissiveIntensity={.69} roughness={.44} />
      </mesh>
      <mesh position-y={.55} rotation={[1.12, .18, -.23]}>
        <torusGeometry args={[.32, .024, 8, 32]} /><meshBasicMaterial color="#ffce9a" />
      </mesh>
      <mesh>
        <latheGeometry args={[bottleProfile, light ? 24 : 42]} />
        <meshPhysicalMaterial color="#bee6d4" transparent opacity={.39} depthWrite={false} side={DoubleSide} roughness={.19} metalness={.17} clearcoat={light ? 0 : .8} />
      </mesh>
      <mesh position-y={1.315}>
        <cylinderGeometry args={[.158, .124, .19, 18]} /><meshStandardMaterial color="#af795b" roughness={.94} />
      </mesh>
    </group>
  );
}

function Stone() {
  return (
    <group position-y={1.51}>
      <mesh scale={[1, .77, .83]} rotation={[.28, .32, -.37]}>
        <dodecahedronGeometry args={[.58, 0]} /><meshStandardMaterial color="#343938" roughness={.98} flatShading />
      </mesh>
      <mesh position={[-.19, -.14, .27]} scale={[.48, .22, .33]} rotation={[.25, -.46, .43]}>
        <icosahedronGeometry args={[.53, 0]} /><meshStandardMaterial color="#4c5250" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function ExhibitObject({ exhibit, look, selected, hovered, light, reduced, onHover, onSelect }: Pick<SceneProps,
  "look" | "selected" | "hovered" | "light" | "reduced" | "onHover" | "onSelect"> & { exhibit: typeof exhibits[number] }) {
  const model = useRef<Group>(null);
  const { id, position, color } = exhibit;
  const highlighted = selected === id || hovered === id;
  useFrame(({ clock }, delta) => {
    if (!model.current) return;
    const float = id === "letter" || id === "stone";
    const lift = float && !reduced ? Math.sin(clock.elapsedTime * 1.24 + position[0]) * .04 : 0;
    model.current.position.y = reduced ? 0 : MathUtils.damp(model.current.position.y, lift, 6, Math.min(delta, .05));
  });

  return (
    <group position={position}>
      <mesh position-y={.45}>
        <boxGeometry args={[1.44, .9, 1.22]} /><meshStandardMaterial color="#65615a" roughness={.82} />
      </mesh>
      <mesh position-y={.897}>
        <boxGeometry args={[1.5, .075, 1.28]} /><meshStandardMaterial color="#938475" roughness={.61} />
      </mesh>
      <mesh position={[0, .66, .617]}>
        <boxGeometry args={[.35, .076, .013]} /><meshStandardMaterial color={color} metalness={.38} roughness={.51} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-.018}>
        <circleGeometry args={[1.07, 36]} /><meshBasicMaterial color="#151616" transparent opacity={.28} depthWrite={false} />
      </mesh>
      {highlighted && (
        <mesh rotation-x={-Math.PI / 2} position-y={-.013}>
          <ringGeometry args={[1.064, 1.081, 48]} /><meshBasicMaterial color={color} />
        </mesh>
      )}
      <pointLight position={[0, 2.9, .24]} color={color} intensity={highlighted ? 16 : 10} distance={5} decay={2} />
      <group ref={model}>
        {id === "clock" && <Clock />}
        {id === "letter" && <Letter />}
        {id === "bottle" && <Bottle light={light} />}
        {id === "stone" && <Stone />}
      </group>
      {!selected && (
        <mesh
          position-y={1.14}
          onPointerOver={(event) => { event.stopPropagation(); if (!look.current.dragged) onHover(id); }}
          onPointerOut={() => onHover(null)}
          onClick={(event) => {
            event.stopPropagation();
            if (event.delta <= 7 && !look.current.dragged) onSelect(id);
          }}
        >
          <boxGeometry args={[1.58, 2.28, 1.32]} /><meshBasicMaterial visible={false} />
        </mesh>
      )}
    </group>
  );
}

export default function MuseumScene(props: SceneProps) {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: initialCamera, fov: 42, near: .1, far: 40 }}
      dpr={props.light ? [1, 1.15] : [1, 1.5]}
      frameloop={props.active ? (props.reduced ? "demand" : "always") : "never"}
      gl={{ alpha: false, antialias: !props.light, powerPreference: "low-power" }}
    >
      <CameraRig {...props} />
      <MuseumRoom light={props.light} reduced={props.reduced} />
      {exhibits.map((exhibit) => <ExhibitObject key={exhibit.id} exhibit={exhibit} {...props} />)}
    </Canvas>
  );
}