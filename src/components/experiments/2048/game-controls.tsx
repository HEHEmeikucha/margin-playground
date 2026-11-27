import { useEffect, useId, useRef } from "react";
import { RotateCcw, Undo2 } from "lucide-react";
import studio from "../../studio/studio.module.css";
import styles from "./game.module.css";

type Props = {
  en: boolean;
  ready: boolean;
  canUndo: boolean;
  confirming: boolean;
  onUndo: () => void;
  onRestartRequest: () => void;
  onRestart: () => void;
  onCancel: () => void;
};

const button = `${studio.button} ${studio.quiet}`;
const primaryButton = `${studio.button} ${styles.primaryControl}`;

export function GameControls({ en, ready, canUndo, confirming, onUndo, onRestartRequest, onRestart, onCancel }: Props) {
  const promptId = useId();
  const restartButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) cancelButton.current?.focus();
  }, [confirming]);

  function cancel() {
    onCancel();
    restartButton.current?.focus();
  }

  return (
    <>
      <div className={styles.controls}>
        <button type="button" className={button} disabled={!canUndo || confirming} onClick={onUndo}>
          <Undo2 size={16} aria-hidden="true" />
          {en ? "Undo" : "撤销"}
        </button>
        <button type="button" className={primaryButton} ref={restartButton} disabled={!ready} aria-expanded={confirming}
          onClick={confirming ? cancel : onRestartRequest}>
          <RotateCcw size={16} aria-hidden="true" />
          {en ? "Restart" : "重新开始"}
        </button>
      </div>
      {confirming && (
        <div role="group" aria-labelledby={promptId} className={styles.confirm}
          onKeyDown={event => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancel();
            }
          }}>
          <p id={promptId}>{en ? "Start over? You’ll lose this round’s progress." : "重新开始会丢失本局进度。"}</p>
          <div className={styles.controls}>
            <button type="button" className={button} ref={cancelButton} onClick={cancel}>{en ? "Cancel" : "取消"}</button>
            <button type="button" className={primaryButton} onClick={onRestart}>{en ? "Start over" : "确认重开"}</button>
          </div>
        </div>
      )}
    </>
  );
}
