import type { Artwork } from '../hooks/useArtworks';
import { useMediaQuery } from '../hooks/useMediaQuery';
import ArtworkCard from './ArtworkCard';
import styles from './GalleryGrid.module.css';

/** Masonry: each piece goes into whichever column is currently shortest, so
 * reading across the rows roughly keeps the sort order (CSS columns would
 * fill the first column top to bottom instead). */
function toColumns(artworks: Artwork[], count: number): Artwork[][] {
  const columns: Artwork[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  for (const a of artworks) {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(a);
    heights[shortest] += a.fullHeight / a.fullWidth;
  }
  return columns;
}

export default function GalleryGrid({ artworks, linkQuery }: { artworks: Artwork[]; linkQuery: string }) {
  const wide = useMediaQuery('(min-width: 600px)');

  if (artworks.length === 0) {
    return <p className={styles.empty}>NO RESULTS</p>;
  }

  return (
    <div className={styles.grid}>
      {toColumns(artworks, wide ? 3 : 1).map((column, i) => (
        <div key={i} className={styles.column}>
          {column.map((a) => (
            <ArtworkCard key={a.id} artwork={a} linkQuery={linkQuery} />
          ))}
        </div>
      ))}
    </div>
  );
}
