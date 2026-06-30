import React from "react";
import styles from "./Filters.module.css";

interface FiltersProps {
  selectedDecade: string;
  onDecadeChange: (decade: string) => void;
  selectedGenre: string;
  onGenreChange: (genre: string) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  genres: string[];
  excludeSynced: boolean;
  onExcludeSyncedChange: (val: boolean) => void;
  totalCount: number;
  filteredCount: number;
  excludedCount: number;
  hasSyncedPlaylist: boolean;
}

export default function Filters({
  selectedDecade,
  onDecadeChange,
  selectedGenre,
  onGenreChange,
  searchQuery,
  onSearchQueryChange,
  genres,
  excludeSynced,
  onExcludeSyncedChange,
  totalCount,
  filteredCount,
  excludedCount,
  hasSyncedPlaylist,
}: FiltersProps) {
  const decades = ["All Eras", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s", "🔥 Live Hits"];

  return (
    <div className={styles.filtersContainer}>
      {/* Search Input */}
      <div className={styles.searchBarWrapper}>
        <div className={styles.searchIcon}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search by song title, artist, or year..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />
      </div>

      {/* Decade Pills */}
      <div className={styles.decadeTabsList}>
        {decades.map((dec) => (
          <button
            key={dec}
            className={`${styles.decadeTab} ${
              selectedDecade === dec ? styles.decadeTabActive : ""
            }`}
            onClick={() => onDecadeChange(dec)}
          >
            {dec}
          </button>
        ))}
      </div>

      {/* Controls Row */}
      <div className={styles.controlsRow}>
        <div className={styles.leftControls}>
          {/* Genre Dropdown */}
          <select
            className={styles.genreSelect}
            value={selectedGenre}
            onChange={(e) => onGenreChange(e.target.value)}
          >
            <option value="All Genres">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          {/* Counts */}
          <span className={styles.statsText}>
            Showing <span className={styles.statsHighlight}>{filteredCount}</span> of{" "}
            <span className={styles.statsHighlight}>{totalCount}</span> songs
            {hasSyncedPlaylist && excludedCount > 0 && (
              <>
                {" "}
                (<span className={styles.statsHighlightCyan}>{excludedCount}</span> in playlist)
              </>
            )}
          </span>
        </div>

        {/* Exclude Switch */}
        {hasSyncedPlaylist && (
          <label className="toggle-container">
            <input
              type="checkbox"
              style={{ display: "none" }}
              checked={excludeSynced}
              onChange={(e) => onExcludeSyncedChange(e.target.checked)}
            />
            <div className="toggle-switch"></div>
            <span className={styles.statsText} style={{ fontWeight: 500 }}>
              Exclude items in playlist
            </span>
          </label>
        )}
      </div>
    </div>
  );
}
