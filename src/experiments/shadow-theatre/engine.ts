export type Point = readonly [number, number];
export type Vertex = readonly [number, number, number];
export type Piece = 0 | 1;
export type Axis = "x" | "z" | "turn";
export type Pose = Readonly<Record<Axis, number>>;
export type Layout = readonly [Pose, Pose];
export type Screen = "front" | "side";
type Solid = Readonly<{ vertices: readonly Vertex[]; faces: readonly (readonly number[])[] }>;

export const pieces = [0, 1] as const;
export const screens = ["front", "side"] as const;
export const lamp: Vertex = [-5, 2.9, -5];
export const wall = 3.6;
export const frame = { width: 144, height: 72, left: -2.4, top: 2.0, scale: 6.5 };
export const step = 0.3;
export const angleStep = Math.PI / 4;
export const matchThreshold = 0.9;

const solids: readonly [Solid, Solid] = [
  {
    vertices: [
      [-0.46, 0, -0.28], [0.46, 0, -0.28], [0.46, 1.08, -0.28], [-0.46, 1.08, -0.28],
      [-0.46, 0, 0.28], [0.46, 0, 0.28], [0.46, 1.08, 0.28], [-0.46, 1.08, 0.28]
    ],
    faces: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]]
  },
  {
    vertices: [
      [-0.47, 0, -0.31], [0.47, 0, -0.31], [0.29, 1.22, -0.31],
      [-0.47, 0, 0.31], [0.47, 0, 0.31], [0.29, 1.22, 0.31]
    ],
    faces: [[0, 2, 1], [3, 4, 5], [0, 3, 5, 2], [1, 2, 5, 4], [0, 1, 4, 3]]
  }
];

export const initialLayout: Layout = [{ x: -4, z: 2, turn: 2 }, { x: 5, z: -2, turn: 0 }];
const referenceLayout: Layout = [{ x: -5, z: 1, turn: 0 }, { x: 5, z: -2, turn: 0 }];

export function limits(piece: Piece, axis: Exclude<Axis, "turn">): readonly [number, number] {
  if (axis === "z") return [-4, 4];
  // Separate lanes keep even fully rotated solids from intersecting.
  return piece === 0 ? [-7, -3] : [3, 7];
}

export function adjust(layout: Layout, piece: Piece, delta: Partial<Pose>): Layout {
  const pose = layout[piece];
  const [minX, maxX] = limits(piece, "x");
  const [minZ, maxZ] = limits(piece, "z");
  const turn = pose.turn + (delta.turn ?? 0);
  const next: Pose = {
    x: Math.min(maxX, Math.max(minX, pose.x + (delta.x ?? 0))),
    z: Math.min(maxZ, Math.max(minZ, pose.z + (delta.z ?? 0))),
    turn: ((turn % 8) + 8) % 8
  };
  if (next.x === pose.x && next.z === pose.z && next.turn === pose.turn) return layout;
  return piece === 0 ? [next, layout[1]] : [layout[0], next];
}

export function solidVertices(piece: Piece, pose: Pose): Vertex[] {
  const cos = Math.cos(pose.turn * angleStep);
  const sin = -Math.sin(pose.turn * angleStep);
  return solids[piece].vertices.map(([x, y, z]) => [
    pose.x * step + x * cos + z * sin, y, pose.z * step - x * sin + z * cos
  ]);
}

export function solidFaces(piece: Piece) {
  return solids[piece].faces;
}

export function projectPoint([x, y, z]: Vertex, screen: Screen): Point {
  const axis = screen === "front" ? 2 : 0;
  const depth = screen === "front" ? z : x;
  const u = screen === "front" ? x : z;
  const origin = screen === "front" ? lamp[0] : lamp[2];
  const magnification = (wall - lamp[axis]) / (depth - lamp[axis]);
  return [
    (origin + (u - origin) * magnification - frame.left) * frame.scale,
    (frame.top - lamp[1] - (y - lamp[1]) * magnification) * frame.scale
  ];
}

function cross([ax, ay]: Point, [bx, by]: Point, [cx, cy]: Point) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function hull(points: Point[]): Point[] {
  const sorted = points.sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
  const chain = (ordered: Point[]) => {
    const out: Point[] = [];
    for (const point of ordered) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], point) <= 1e-8) out.pop();
      out.push(point);
    }
    return out.slice(0, -1);
  };
  return [...chain(sorted), ...chain(sorted.reverse())];
}

function silhouette(vertices: Record<Piece, Vertex[]>, screen: Screen) {
  return pieces.map(piece => hull(vertices[piece].map(vertex => projectPoint(vertex, screen))));
}

function rasterize(polygons: readonly Point[][]) {
  const { width, height } = frame;
  const mask = new Uint8Array(width * height);
  for (const polygon of polygons) {
    const first = Math.max(0, Math.floor(Math.min(...polygon.map(([, y]) => y))));
    const last = Math.min(height, Math.ceil(Math.max(...polygon.map(([, y]) => y))));
    for (let row = first; row < last; row++) {
      const y = row + 0.5;
      const intersections = polygon.flatMap(([ax, ay], index) => {
        const [bx, by] = polygon[(index + 1) % polygon.length];
        return (ay > y) === (by > y) ? [] : [ax + (bx - ax) * ((y - ay) / (by - ay))];
      });
      if (intersections.length < 2) continue;
      const from = Math.max(0, Math.ceil(Math.min(...intersections) - 0.5));
      const to = Math.min(width, Math.ceil(Math.max(...intersections) - 0.5));
      if (from < to) mask.fill(1, row * width + from, row * width + to);
    }
  }
  return mask;
}

function overlap(actual: Uint8Array, target: Uint8Array) {
  let common = 0;
  let union = 0;
  for (let i = 0; i < actual.length; i++) {
    common += actual[i] & target[i];
    union += actual[i] | target[i];
  }
  return union === 0 ? 0 : common / union;
}

function verticesOf(layout: Layout): Record<Piece, Vertex[]> {
  return { 0: solidVertices(0, layout[0]), 1: solidVertices(1, layout[1]) };
}

const referenceVertices = verticesOf(referenceLayout);
export const targets = {
  front: silhouette(referenceVertices, "front"),
  side: silhouette(referenceVertices, "side")
};
const targetMasks = { front: rasterize(targets.front), side: rasterize(targets.side) };

export function inspect(layout: Layout) {
  const valid = pieces.every(piece => {
    const pose = layout[piece];
    return (["x", "z"] as const).every(axis => {
      const [min, max] = limits(piece, axis);
      return Number.isInteger(pose[axis]) && pose[axis] >= min && pose[axis] <= max;
    }) && Number.isInteger(pose.turn) && pose.turn >= 0 && pose.turn < 8;
  });
  const vertices = verticesOf(layout);
  const measure = (screen: Screen) => {
    const polygons = silhouette(vertices, screen);
    const fits = polygons.every(polygon => polygon.length >= 3 && polygon.every(([x, y]) =>
      x >= 0 && x <= frame.width && y >= 0 && y <= frame.height));
    const score = overlap(rasterize(polygons), targetMasks[screen]);
    return { polygons, fits, score, ready: fits && score >= matchThreshold };
  };
  const front = measure("front");
  const side = measure("side");
  return { front, side, valid, complete: valid && front.ready && side.ready };
}
