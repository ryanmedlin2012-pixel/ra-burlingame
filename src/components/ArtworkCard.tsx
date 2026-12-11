import { Link } from 'react-router-dom';
import type { Artwork } from '../hooks/useArtworks';
import styles from './ArtworkCard.module.css';

/** The whole piece, cropped to its edges, at the column's width and its own height. */
export default function ArtworkCard({ artwork, linkQuery }: { artwork: Artwork; linkQuery: string }) {
  return (
    <Link to={`/piece/${artwork.id}${linkQuery}`} className={styles.card}>
      <img
        src={artwork.thumb}
        srcSet={`${artwork.thumb} 480w, ${artwork.full} 1600w`}
        sizes="(min-width: 600px) 33vw, 100vw"
        width={artwork.fullWidth}
        height={artwork.fullHeight}
        alt={artwork.title}
        loading="lazy"
      />
    </Link>
  );
}
