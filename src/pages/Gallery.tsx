import { useMemo } from 'react';
import {
  ACTIVE_SERIES,
  artworks as allArtworks,
  buildFilterQuery,
  filterAndSortArtworks,
  useArtworks,
  YEAR_MAX,
  YEAR_MIN,
} from '../hooks/useArtworks';
import Nav from '../components/Nav';
import FilterBar from '../components/FilterBar';
import FilterFab from '../components/FilterFab';
import GalleryGrid from '../components/GalleryGrid';
import Footer from '../components/Footer';
import FeaturedCarousel from '../components/FeaturedCarousel';
import SwipeCarousel from '../components/SwipeCarousel';
import { useMediaQuery } from '../hooks/useMediaQuery';
import SeriesTiles from '../components/SeriesTiles';
import styles from './Gallery.module.css';

const FEATURED_SERIES = 'Featured work';

/** Grid pieces that always sit at the end, whatever the sort. */
const GRID_LAST_IDS = ['2026-03-23-lunar-01'];

export default function Gallery() {
  const {
    artworks,
    total,
    search,
    setSearch,
    sortKey,
    setSortKey,
    yearMin,
    setYearMin,
    yearMax,
    setYearMax,
    sizeBucket,
    setSizeBucket,
    series,
    setSeries,
  } = useArtworks();
  const isPhone = useMediaQuery('(max-width: 767px)');
  const Carousel = isPhone ? SwipeCarousel : FeaturedCarousel;
  const linkQuery = buildFilterQuery({ search, sortKey, yearMin, yearMax, sizeBucket, series });

  const featuredParams = { search, sortKey, yearMin, yearMax, sizeBucket, series: FEATURED_SERIES };
  const featuredQuery = buildFilterQuery(featuredParams);
  const featuredPieces = useMemo(
    () => filterAndSortArtworks(allArtworks, featuredParams),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [search, sortKey, yearMin, yearMax, sizeBucket],
  );

  const activeCount = [
    search.trim() !== '',
    series !== 'all',
    sortKey !== 'date-desc',
    yearMin !== YEAR_MIN || yearMax !== YEAR_MAX,
    sizeBucket !== 'all',
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSearch('');
    setSeries('all');
    setSortKey('date-desc');
    setYearMin(YEAR_MIN);
    setYearMax(YEAR_MAX);
    setSizeBucket('all');
  };

  return (
    <div className={styles.root}>
      <Nav />
      <div className={styles.page}>
        {series === 'all' ? (
          <>
            <Carousel title={FEATURED_SERIES} pieces={featuredPieces} linkQuery={featuredQuery} />
            <GalleryGrid
              artworks={artworks
                .filter((a) => !a.series.includes(FEATURED_SERIES))
                .sort((a, b) => Number(GRID_LAST_IDS.includes(a.id)) - Number(GRID_LAST_IDS.includes(b.id)))}
              linkQuery={linkQuery}
            />
          </>
        ) : (
          <>
            <Carousel key={series} title={series} pieces={artworks} linkQuery={linkQuery} />
            <SeriesTiles
              series={ACTIVE_SERIES.filter((s) => s !== series)}
              onSelect={(s) => {
                setSeries(s);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>
      <FilterFab activeCount={activeCount}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          series={series}
          onSeriesChange={setSeries}
          sortKey={sortKey}
          onSortChange={setSortKey}
          yearMin={yearMin}
          yearMax={yearMax}
          yearBoundMin={YEAR_MIN}
          yearBoundMax={YEAR_MAX}
          onYearMinChange={setYearMin}
          onYearMaxChange={setYearMax}
          sizeBucket={sizeBucket}
          onSizeBucketChange={setSizeBucket}
          count={artworks.length}
          total={total}
          onReset={resetFilters}
          canReset={activeCount > 0}
        />
      </FilterFab>
      <Footer />
    </div>
  );
}
