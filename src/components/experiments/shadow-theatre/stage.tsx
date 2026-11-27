import { useRef, type PointerEvent } from "react";
import {
  adjust, limits, pieces, solidFaces, solidVertices, step,
  type Layout, type Piece, type Point, type Vertex
} from "@/experiments/shadow-theatre/engine";
import styles from "./shadow-theatre.module.css";

const axisX = [34, 12] as const;
const axisZ = [-24, 15] as const;
const determinant = axisX[0] * axisZ[1] - axisX[1] * axisZ[0];

function view([x, y, z]: Vertex): Point {
  return [160 + axisX[0] * x + axisZ[0] * z, 97 + axisX[1] * x + axisZ[1] * z - 40 * y];
}

const polygon = (points: readonly Point[]) => points.map(([x, y]) => `${x},${y}`).join(" ");
const surface = (vertices: readonly Vertex[]) => polygon(vertices.map(view));
const deck = surface([[-2.65, 0, -1.7], [2.65, 0, -1.7], [2.65, 0, 1.7], [-2.65, 0, 1.7]]);
const thickness = surface([[-2.65, 0, 1.7], [2.65, 0, 1.7], [2.65, -0.18, 1.7], [-2.65, -0.18, 1.7]]);
const end = surface([[2.65, 0, -1.7], [2.65, -0.18, -1.7], [2.65, -0.18, 1.7], [2.65, 0, 1.7]]);

function cursor(event: PointerEvent<SVGElement>, svg: SVGSVGElement) {
  const ctm = svg.getScreenCTM();
  return ctm ? new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse()) : null;
}

type Drag = { id: number; piece: Piece; start: DOMPoint; base: Layout; latest: Layout };
type Props = {
  layout: Layout;
  preview: Layout | null;
  selected: Piece;
  onSelect: (piece: Piece) => void;
  onPreview: (layout: Layout | null) => void;
  onPlace: (base: Layout, layout: Layout) => void;
};

export function Stage({ layout, preview, selected, onSelect, onPreview, onPlace }: Props) {
  const drag = useRef<Drag | null>(null);
  const visible = preview ?? layout;

  function start(event: PointerEvent<SVGGElement>, piece: Piece) {
    if (event.button !== 0 || event.pointerType === "touch" || drag.current) return;
    const svg = event.currentTarget.ownerSVGElement;
    const point = svg && cursor(event, svg);
    if (!svg || !point) return;
    event.preventDefault();
    onSelect(piece);
    svg.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, piece, start: point, base: layout, latest: layout };
    onPreview(layout);
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const point = cursor(event, event.currentTarget);
    if (!point) return;
    const u = point.x - current.start.x;
    const v = point.y - current.start.y;
    const next = adjust(current.base, current.piece, {
      x: Math.round((axisZ[1] * u - axisZ[0] * v) / determinant / step),
      z: Math.round((-axisX[1] * u + axisX[0] * v) / determinant / step)
    });
    if (next[current.piece].x === current.latest[current.piece].x &&
        next[current.piece].z === current.latest[current.piece].z) return;
    current.latest = next;
    onPreview(next);
  }

  function finish(event: PointerEvent<SVGSVGElement>, commit: boolean) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    onPreview(null);
    if (commit) onPlace(current.base, current.latest);
  }

  return (
    <svg viewBox="0 0 320 182" aria-hidden="true" className={styles.stageDrawing}
      onPointerMove={move} onPointerUp={event => finish(event, true)}
      onPointerCancel={event => finish(event, false)} onLostPointerCapture={event => finish(event, false)}>
      <path className={styles.lampRay} d="M159 31 107 89M169 31l52 59" />
      <path className={styles.lamp} d="M157 16h14l6 12h-26z" />
      <path className={styles.lampRay} d="M164 6v10" />
      <polygon className={styles.deckEdge} points={end} />
      <polygon className={styles.deckEdge} points={thickness} />
      <polygon className={styles.deck} points={deck} />
      {pieces.map(piece => {
        const [minX, maxX] = limits(piece, "x");
        const [minZ, maxZ] = limits(piece, "z");
        return <polygon key={piece} className={styles.lane} points={surface([
          [minX * step, 0, minZ * step], [maxX * step, 0, minZ * step],
          [maxX * step, 0, maxZ * step], [minX * step, 0, maxZ * step]
        ])} />;
      })}
      {[...pieces].sort((a, b) => visible[a].x + visible[a].z - visible[b].x - visible[b].z).map(piece => {
        const vertices = solidVertices(piece, visible[piece]);
        const [labelX, labelY] = view([visible[piece].x * step, piece === 0 ? 1.08 : 1.22, visible[piece].z * step]);
        const faces = solidFaces(piece).flatMap((face, index) => {
          const projected = face.map(i => view(vertices[i]));
          const area = projected.reduce((sum, [x, y], i) => {
            const [nextX, nextY] = projected[(i + 1) % projected.length];
            return sum + x * nextY - y * nextX;
          }, 0);
          return area < 0 ? [{ index, outline: polygon(projected) }] : [];
        });
        return (
          <g key={piece} data-piece={piece === 0 ? "a" : "b"} data-selected={selected === piece}
            className={styles.dragSolid} onPointerDown={event => start(event, piece)}>
            {faces.map(({ index, outline }) => <polygon key={index} points={outline} data-face={index} />)}
            <text x={labelX} y={labelY - 11} textAnchor="middle">{piece === 0 ? "A" : "B"}</text>
          </g>
        );
      })}
    </svg>
  );
}
