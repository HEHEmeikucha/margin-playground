"use client";

import { useId, useMemo, useReducer, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Minus, RotateCcw, RotateCw, Undo2
} from "lucide-react";
import { useEdition } from "@/components/edition";
import { Register } from "@/components/studio/studio-ui";
import studio from "@/components/studio/studio.module.css";
import {
  frame, inspect, limits, pieces, screens, targets, type Axis, type Layout, type Piece, type Point
} from "@/experiments/shadow-theatre/engine";
import { initialState, reducer, type Result } from "@/experiments/shadow-theatre/state";
import { copy } from "./copy";
import { Stage } from "./stage";
import styles from "./shadow-theatre.module.css";

const adjustments = [
  { axis: "x", minus: ArrowLeft, plus: ArrowRight },
  { axis: "z", minus: ArrowUp, plus: ArrowDown },
  { axis: "turn", minus: RotateCcw, plus: RotateCw }
] as const;

function path(polygons: readonly Point[][]) {
  return polygons.map(polygon => `M${polygon.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`).join("");
}

const outlines = { front: path(targets.front), side: path(targets.side) };

export function ShadowTheatre() {
  const text = copy[useEdition()];
  const id = useId();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [selected, setSelected] = useState<Piece>(0);
  const [preview, setPreview] = useState<Layout | null>(null);
  const layout = preview ?? state.layout;
  const reading = useMemo(() => inspect(layout), [layout]);
  const pose = layout[selected];
  const complete = preview === null && state.result === "complete";

  function check() {
    const { valid, front, side } = reading;
    const result: Result = !valid || !front.fits || !side.fits ? "bounds"
      : reading.complete ? "complete"
      : front.ready ? "side" : side.ready ? "front" : "both";
    dispatch({ type: "check", result });
  }

  function nudge(axis: Axis, direction: number) {
    dispatch({ type: "adjust", piece: selected, delta: { [axis]: direction } });
  }

  function atLimit(axis: Axis, direction: number) {
    if (preview !== null) return true;
    if (axis === "turn") return false;
    const [min, max] = limits(selected, axis);
    return direction < 0 ? pose[axis] <= min : pose[axis] >= max;
  }

  function reset() {
    setSelected(0);
    dispatch({ type: "reset" });
  }

  return (
    <section className={styles.theatre} aria-labelledby={`${id}-title`}>
      <header className={styles.heading}>
        <div>
          <p className={`${studio.meta} ${styles.plate}`}><Register />{text.plate}</p>
          <h2 id={`${id}-title`}>{text.title}</h2>
        </div>
        <p>{text.goal}</p>
      </header>

      <div className={styles.visuals}>
        <div className={styles.readings}>
          {screens.map((screen, index) => {
            const { polygons, score, fits, ready } = reading[screen];
            const status = !fits ? "clipped" : ready ? "ready" : score >= 0.78 ? "close" : "off";
            return (
              <figure key={screen} className={styles.screen} data-ready={ready}>
                <figcaption className={styles.figcaption}>
                  <span className={`${studio.meta} ${styles.figureNumber}`}>0{index + 1}</span>
                  <span>{text.screens[screen]}</span>
                </figcaption>
                <svg className={styles.projection} viewBox={`0 0 ${frame.width} ${frame.height}`} aria-hidden="true">
                  <rect className={styles.paper} width={frame.width} height={frame.height} />
                  <path className={styles.registration}
                    d={`M4 9V4h5 M${frame.width - 9} 4h5v5 M4 ${frame.height - 9}v5h5 M${frame.width - 9} ${frame.height - 4}h5v-5`} />
                  <path className={styles.shadow} d={path(polygons)} />
                  {!complete && <path className={styles.outline} d={outlines[screen]} />}
                </svg>
                <div className={styles.screenStatus}>
                  {ready ? <Check size={14} aria-hidden="true" /> : <Minus size={14} aria-hidden="true" />}
                  <span>{text.screenStatus[status]}</span>
                </div>
              </figure>
            );
          })}
        </div>

        <figure className={styles.stage}>
          <figcaption className={styles.figcaption}>
            <span className={`${studio.meta} ${styles.figureNumber}`}>03</span>
            <span>{text.stage}</span>
          </figcaption>
          <Stage layout={state.layout} preview={preview} selected={selected}
            onSelect={setSelected} onPreview={setPreview}
            onPlace={(base, next) => dispatch({ type: "place", base, layout: next })} />
          <p className={styles.stageCaption}>{text.stageCaption}<span className={styles.dragHelp}> · {text.drag}</span></p>
        </figure>
      </div>

      <div className={styles.console}>
        <fieldset className={styles.objects}>
          <legend className={studio.meta}>{text.setup}</legend>
          <div className={styles.objectList}>
            {pieces.map(piece => (
              <button type="button" key={piece}
                className={`${studio.button} ${studio.quiet} ${styles.object}`}
                aria-pressed={selected === piece} onClick={() => setSelected(piece)} disabled={preview !== null}>
                <span className={styles.pieceMark} data-piece={piece === 0 ? "a" : "b"}>{piece === 0 ? "A" : "B"}</span>
                {text.pieces[piece]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.adjustments}>
          <legend className={studio.meta}>{text.controls} / {selected === 0 ? "A" : "B"}</legend>
          <div className={styles.axes}>
            {adjustments.map(({ axis, minus: MinusIcon, plus: PlusIcon }) => {
              const center = axis === "turn" ? `${pose.turn * 45}°` : `${pose[axis] > 0 ? "+" : ""}${pose[axis]}`;
              return (
                <div className={styles.axis} key={axis} role="group" aria-labelledby={`${id}-${axis}`}>
                  <span className={styles.axisLabel} id={`${id}-${axis}`}>{text.axis[axis]}</span>
                  <div className={styles.stepper}>
                    <button type="button" className={`${studio.button} ${studio.quiet}`}
                      aria-label={text.minus[axis]} disabled={atLimit(axis, -1)} onClick={() => nudge(axis, -1)}>
                      <MinusIcon size={16} aria-hidden="true" />
                    </button>
                    <span className={styles.value}>{center}</span>
                    <button type="button" className={`${studio.button} ${studio.quiet}`}
                      aria-label={text.plus[axis]} disabled={atLimit(axis, 1)} onClick={() => nudge(axis, 1)}>
                      <PlusIcon size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className={styles.actions}>
          <button type="button" className={`${studio.button} ${studio.quiet} ${styles.actionSecondary}`}
            disabled={!state.history.length || preview !== null} onClick={() => dispatch({ type: "undo" })}>
            <Undo2 size={16} aria-hidden="true" />{text.undo}
          </button>
          <button type="button" className={`${studio.button} ${studio.quiet} ${styles.actionSecondary}`}
            disabled={preview !== null} onClick={reset}><RotateCcw size={15} aria-hidden="true" />{text.reset}</button>
          <button type="button" className={`${studio.button} ${styles.check}`}
            disabled={preview !== null} onClick={check}><Check size={16} aria-hidden="true" />{text.check}</button>
        </div>
      </div>

      <p className={styles.feedback} data-complete={complete} role="status">
        {preview === null && state.result && text.results[state.result]}
      </p>
      <div className={`${studio.meta} ${styles.endnote}`}>
        <div className={styles.key}>
          <span><i className={styles.keySolid} aria-hidden="true" />{text.solidKey}</span>
          <span><i className={styles.keyOutline} aria-hidden="true" />{text.targetKey}</span>
        </div>
        <p>{text.endnote}</p>
      </div>
    </section>
  );
}
