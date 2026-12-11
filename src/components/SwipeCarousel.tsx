import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Artwork } from '../hooks/useArtworks';
import styles from './SwipeCarousel.module.css';

const SWIPE_DISTANCE = 0.18; // of the slide width
const SWIPE_VELOCITY = 0.4; // px per ms — a quick flick counts even if short
const AXIS_LOCK = 8; // px of movement before deciding swipe vs page scroll

/** Phone carousel: one piece per slide, moved by horizontal swipes or the
 * chevrons. touch-action: pan-y leaves vertical scrolling to the page. */
export default function SwipeCarousel({
  title,
  pieces,
  linkQuery,
}: {
  title: string;
  pieces: Artwork[];
  linkQuery: string;
}) {
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef({ id: -1, x: 0, y: 0, t: 0, axis: '' as '' | 'x' | 'y', swiped: false });
  // Slides load as they come near, and stay loaded once seen.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0, 1]));

  const last = pieces.length - 1;
  const current = Math.min(index, last);

  useEffect(() => {
    setLoaded((prev) => {
      const next = new Set(prev);
      [current - 1, current, current + 1].forEach((i) => i >= 0 && i <= last && next.add(i));
      return next.size === prev.size ? prev : next;
    });
  }, [current, last]);

  if (pieces.length === 0) return null;

  const go = (i: number) => setIndex(Math.max(0, Math.min(last, i)));

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), axis: '', swiped: false };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (g.axis === 'x') {
        setDragging(true);
        stageRef.current?.setPointerCapture(e.pointerId);
      }
    }
    if (g.axis !== 'x') return;
    const atEdge = (current === 0 && dx > 0) || (current === last && dx < 0);
    setOffset(atEdge ? dx * 0.3 : dx);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g.id !== e.pointerId) return;
    g.id = -1;
    if (g.axis !== 'x') return;
    const dx = e.clientX - g.x;
    const width = stageRef.current?.clientWidth ?? 1;
    const velocity = Math.abs(dx) / Math.max(1, performance.now() - g.t);
    if (Math.abs(dx) > width * SWIPE_DISTANCE || velocity > SWIPE_VELOCITY) go(current + (dx < 0 ? 1 : -1));
    g.swiped = true;
    setDragging(false);
    setOffset(0);
  };

  const onPointerCancel = () => {
    gesture.current.id = -1;
    setDragging(false);
    setOffset(0);
  };

  // A swipe that ends over a piece would otherwise also open it.
  const onClickCapture = (e: React.MouseEvent) => {
    if (gesture.current.swiped) {
      e.preventDefault();
      e.stopPropagation();
      gesture.current.swiped = false;
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.counter}>
          {current + 1} / {pieces.length}
        </span>
      </div>
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
      >
        <div
          className={`${styles.track} ${dragging ? styles.dragging : ''}`}
          style={{ transform: `translateX(calc(${-current * 100}% + ${offset}px))` }}
        >
          {pieces.map((a, i) => (
            <Link
              key={a.id}
              to={`/piece/${a.id}${linkQuery}`}
              className={styles.slide}
              draggable={false}
              aria-hidden={i !== current}
              tabIndex={i === current ? 0 : -1}
            >
              <span className={styles.frame}>
                {loaded.has(i) && (
                  <img src={a.full} alt={a.title} width={a.fullWidth} height={a.fullHeight} draggable={false} />
                )}
              </span>
              <span className={styles.caption}>{a.title}</span>
            </Link>
          ))}
        </div>
        {current > 0 && (
          <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => go(current - 1)} aria-label="Previous piece">
            ‹
          </button>
        )}
        {current < last && (
          <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => go(current + 1)} aria-label="Next piece">
            ›
          </button>
        )}
      </div>
    </section>
  );
}
