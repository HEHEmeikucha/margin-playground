"use client";

import { useState, type DragEvent } from "react";
import { Link2 } from "lucide-react";
import { categories, relationTypes, type Category, type RelationType } from "@/experiments/the-archive/case-001";
import { dossierById, matchingRelation, pairKey, type Connection, type Investigation } from "@/experiments/the-archive/investigation";
import studio from "../../studio/studio.module.css";
import { ticket, type Dispatch, type Translate } from "./workbench";
import styles from "./archive.module.css";

const dragType = "text/x-margin-archive-record";

export function EvidenceBoard({ state, t, dispatch, open }: {
  state: Investigation; t: Translate; dispatch: Dispatch; open: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Category | "all">("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [type, setType] = useState<RelationType | "">("");
  const picks = selected.filter(id => state.board.includes(id));
  const current = picks.length === 2 ? state.connections.find(link => pairKey(link) === pairKey({ a: picks[0], b: picks[1] })) : undefined;
  const title = (id: string) => `${id} · ${t(dossierById.get(id)!.title)}`;
  const select = (id: string) => {
    setType("");
    setSelected(picks.includes(id) ? picks.filter(pick => pick !== id) : [...picks.slice(-1), id]);
  };
  const beginDrag = (event: DragEvent, id: string) => {
    event.dataTransfer.setData(dragType, id);
    event.dataTransfer.effectAllowed = "copy";
  };
  const allowDrop = (event: DragEvent) => {
    if (event.dataTransfer.types.includes(dragType)) event.preventDefault();
  };
  const resolveDrop = (event: DragEvent, target?: string) => {
    event.preventDefault();
    event.stopPropagation();
    const id = event.dataTransfer.getData(dragType);
    if (!state.saved.includes(id) || id === target) return;
    if (!state.board.includes(id)) dispatch({ kind: "board", id }, t(["档案已上板。", "Record pinned to the board."]));
    if (target) {
      setType("");
      setSelected([id, target]);
    }
  };
  const visible = state.saved.filter(id => filter === "all" || (state.categories[id] ?? dossierById.get(id)!.category) === filter);
  const edit = ({ a, b, type }: Connection) => {
    setSelected([a, b]);
    setType(type);
    requestAnimationFrame(() => document.getElementById("archive-relation-type")?.focus());
  };
  return <div className={styles.desk}>
    <aside className={styles.rail} aria-label={t(["证据库", "Evidence library"])}>
      <p className={styles.kicker}>{t(["证据库", "EVIDENCE LIBRARY"])} · {state.saved.length}</p>
      <label className={styles.label}>{t(["按分类查找", "Filter by category"])}
        <select className={studio.field} value={filter} onChange={event => setFilter(event.currentTarget.value as typeof filter)}>
          <option value="all">{t(["全部档案", "All records"])}</option>
          {Object.entries(categories).map(([key, copy]) => <option key={key} value={key}>{t(copy)}</option>)}
        </select>
      </label>
      {visible.length === 0 && <p>{t(["此处没有档案。在阅读器中收藏档案，或试试其他分类。", "No records here. Collect records in the reader or try a different category."])}</p>}
      {visible.map(id => <div key={id} className={styles.libraryCard} draggable onDragStart={event => beginDrag(event, id)}>
        <button type="button" className={styles.indexButton} onClick={() => open(id)}>
          <span>{state.important.includes(id) ? "★ " : ""}{title(id)}</span>
        </button>
        {!state.board.includes(id) && <button type="button" className={ticket} onClick={() => dispatch({ kind: "board", id }, t(["档案已上板。", "Record pinned to the board."]))}>
          {t(["上板", "Pin"])} {id}
        </button>}
      </div>)}
    </aside>
    <section className={styles.panel} aria-labelledby="archive-board-title">
      <p className={styles.kicker}><Link2 size={16} aria-hidden="true" /> {state.connections.length} / {t(["已登记关联", "LINKS FILED"])}</p>
      <h3 id="archive-board-title">{t(["证据板", "Evidence board"])}</h3>
      <p>{t(["先把收藏的档案放上板，再选中两张进行对照。也可以把档案拖到另一张卡片上。", "Pin collected records and select two to compare. You can also drag a record onto another card."])}</p>
      <div className={styles.pinboard} onDragOver={allowDrop} onDrop={resolveDrop}>
        {!state.board.length && <p>{t(["把档案拖到此处，或在证据库点「上板」。", "Drop a record here, or use Pin in the evidence library."])}</p>}
        {state.board.map(id => <div key={id} className={styles.pin} onDragOver={allowDrop} onDrop={event => resolveDrop(event, id)}>
          <button type="button" className={styles.indexButton} draggable onDragStart={event => beginDrag(event, id)}
            aria-pressed={picks.includes(id)} onClick={() => select(id)}><span>{title(id)}</span></button>
          <button type="button" className={styles.textButton} onClick={() => {
            setSelected(picks.filter(pick => pick !== id));
            setType("");
            dispatch({ kind: "board", id }, t(["已移出卡片及相关关联。", "Card and its links removed from the board."]));
          }}>{t(["移出", "Unpin"])} {id}</button>
        </div>)}
      </div>
      {!!picks.length && <div className={styles.compare}>
        {picks.map(id => <article key={id} className={styles.slip}>
          <strong>{title(id)}</strong><p>{t(dossierById.get(id)!.text[0])}</p>
        </article>)}
      </div>}
      {picks.length === 2 && <form className={styles.question} onSubmit={event => {
        event.preventDefault();
        const relationType = type || current?.type;
        if (relationType && dispatch({ kind: "connect", connection: { a: picks[0], b: picks[1], type: relationType } },
          t(["关联已登记。", "Evidence link filed."]))) {
          setSelected([]);
          setType("");
        }
      }}>
        <label className={styles.label}>{t(["关系类型", "Relationship type"])}
          <select id="archive-relation-type" className={studio.field} value={type || current?.type || ""} required
            onChange={event => setType(event.currentTarget.value as typeof type)}>
            <option value="">{t(["选择关系", "Choose a relationship"])}</option>
            {Object.entries(relationTypes).map(([value, copy]) => <option key={value} value={value}>{t(copy)}</option>)}
          </select>
        </label>
        <button type="submit" className={studio.button}>{current ? t(["更新关联", "Update link"]) : t(["建立关联", "Create link"])}</button>
      </form>}
      <ul className={styles.entries}>
        {state.connections.map(link => {
          const relation = matchingRelation(link);
          return <li className={styles.linkRecord} key={pairKey(link)}>
            <p className={styles.kicker}>{link.a} <Link2 size={15} aria-hidden="true" /> {link.b} · {t(relationTypes[link.type])}</p>
            <p>{relation ? t(relation.explanation) : t(["已保留为调查假设，但这组档案和关系类型没有对应的预设验证。", "Kept as a working hypothesis; there is no verified match for this pair and relationship."])}</p>
            <div className={styles.actions}>
              <button type="button" className={ticket} onClick={() => edit(link)}>{t(["修改关联", "Edit link"])} {link.a}/{link.b}</button>
              <button type="button" className={ticket} onClick={() => dispatch({ kind: "disconnect", pair: pairKey(link) }, t(["已删除关联。", "Evidence link removed."]))}>{t(["删除关联", "Delete link"])} {link.a}/{link.b}</button>
            </div>
          </li>;
        })}
      </ul>
    </section>
  </div>;
}
