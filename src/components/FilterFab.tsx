import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './FilterFab.module.css';

/** Floating button pinned bottom-right that opens its children as a panel
 * growing out of it. Escape or a click outside closes it. */
export default function FilterFab({ activeCount, children }: { activeCount: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={styles.root}>
      <div
        id="filter-panel"
        className={`${styles.panel} ${open ? styles.panelOpen : ''}`}
        role="dialog"
        aria-label="Sort and filter"
        inert={!open}
      >
        {children}
      </div>
      <button
        ref={buttonRef}
        type="button"
        className={styles.fab}
        aria-expanded={open}
        aria-controls="filter-panel"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'CLOSE ×' : 'SORT / FILTER'}
        {!open && activeCount > 0 && <span className={styles.badge}>{activeCount}</span>}
      </button>
    </div>
  );
}
