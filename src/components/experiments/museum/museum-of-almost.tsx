"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PrintArrow } from "../../home/home-marks";
import { Register } from "../../studio/studio-ui";
import { useEdition } from "../../edition";
import studio from "../../studio/studio.module.css";
import { chineseLabels, exhibits, type ExhibitId } from "./exhibits";
import { ExhibitPrint } from "./exhibit-print";
import styles from "./museum.module.css";

export function MuseumOfAlmost() {
  const en = useEdition() === "en";
  const text = (zh: string, english: string) => en ? english : zh;
  const [selected, setSelected] = useState<ExhibitId | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const gallery = en ? exhibits : exhibits.map(exhibit => ({ ...exhibit, ...chineseLabels[exhibit.id] }));
  const exhibit = gallery.find(({ id }) => id === selected);

  useEffect(() => {
    if (selected) heading.current?.focus();
  }, [selected]);

  function select(id: ExhibitId, button: HTMLButtonElement) {
    trigger.current = button;
    if (id === selected) heading.current?.focus();
    else setSelected(id);
  }

  function returnToGallery() {
    setSelected(null);
    trigger.current?.focus();
  }

  return (
    <section className={styles.museum} aria-label={text("博物馆展厅", "Museum gallery")} onKeyDown={(event) => {
      if (event.key === "Escape" && selected) {
        event.preventDefault();
        returnToGallery();
      }
    }}>
      <div className={styles.stage}>
        <div className={`${studio.meta} ${styles.roomStrip}`}>
          <span>MARGIN / 001</span>
          <Register />
          <span>{text("展厅导览", "Exhibition plan")}</span>
        </div>
        <div className={styles.plan} role="group" aria-label={text("展厅导览", "Exhibition plan")}>
          {gallery.map(({ id, name, number }) => (
            <button key={id} type="button" className={styles.plate} data-exhibit={id}
              aria-pressed={selected === id} aria-controls="museum-label"
              onClick={(event) => select(id, event.currentTarget)}>
              <span className={`${studio.meta} ${styles.plateIndex}`}>{number}</span>
              <ExhibitPrint object={id} />
              <span className={styles.plateName}>{name}<PrintArrow /></span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.catalog}>
        <div id="museum-label" className={styles.label} data-selected={Boolean(exhibit)}>
          <p className={studio.meta}>{exhibit ? `${text("展品", "EXHIBIT")} / ${exhibit.number}` : text("常设馆藏 / 04", "PERMANENT COLLECTION / 04")}</p>
          <h2 ref={heading} tabIndex={-1}>{exhibit?.title ?? text("收藏那些没发生的瞬间。", "A collection of unfinished moments.")}</h2>
          {exhibit && <>
            <p key={exhibit.id} className={styles.caption}>{exhibit.description}</p>
            <button className={`${studio.button} ${studio.quiet}`} type="button" onClick={returnToGallery}>
              <ArrowLeft size={16} aria-hidden="true" /> {text("回到展厅", "Gallery")}
            </button>
          </>}
        </div>
        <div className={styles.directory} role="group" aria-label={text("展品索引", "Exhibits")}>
          {gallery.map(({ id, name, number }) => (
            <button key={id} type="button" className={`${studio.button} ${studio.quiet}`}
              aria-pressed={selected === id} aria-controls="museum-label"
              onClick={(event) => select(id, event.currentTarget)}>
              <span className={studio.meta}>{number}</span>{name}<PrintArrow />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
