"use client";

import { useState, useEffect, useMemo } from "react";
import styles from "./page.module.css";
import { curatedHits, Song } from "@/data/hits";
import { isSongInPlaylist, PlaylistItem } from "@/utils/matching";
import Filters from "@/components/Filters";
import PlaylistSync from "@/components/PlaylistSync";
import SongCard from "@/components/SongCard";

type LiveSong = Song & { artwork?: string | null };

export default function Dashboard() {
  // Category / Filter states
  const [selectedDecade, setSelectedDecade] = useState("All Eras");
  const [selectedGenre, setSelectedGenre] = useState("All Genres");
  const [searchQuery, setSearchQuery] = useState("");
  const [excludeSynced, setExcludeSynced] = useState(false);

  // Sync state
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [playlistTitle, setPlaylistTitle] = useState("");
  const [playlistItems, setPlaylistItems] = useState<PlaylistItem[]>([]);
  const [sensitivity, setSensitivity] = useState<"strict" | "loose">("loose");

  // Live Charts state
  const [liveHits, setLiveHits] = useState<LiveSong[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState("");

  // Fetch live charts on mount
  useEffect(() => {
    async function fetchLiveCharts() {
      setLiveLoading(true);
      setLiveError("");
      try {
        const response = await fetch("/api/charts");
        const data = await response.json();
        if (response.ok && data.success) {
          setLiveHits(data.songs);
        } else {
          setLiveError(data.error || "Failed to load live charts.");
        }
      } catch (err: any) {
        setLiveError("Could not connect to charts API.");
        console.error(err);
      } finally {
        setLiveLoading(false);
      }
    }

    fetchLiveCharts();
  }, []);

  // Compute all available songs based on current decade tab selection
  const songsForActiveTab = useMemo(() => {
    if (selectedDecade === "🔥 Live Hits") {
      return liveHits;
    }
    if (selectedDecade === "All Eras") {
      return curatedHits;
    }
    // Specific decade e.g. "1980s"
    return curatedHits.filter((song) => song.decade === selectedDecade);
  }, [selectedDecade, liveHits]);

  // Compute unique genres dynamically based on the songs shown in the active tab
  const availableGenres = useMemo(() => {
    const genresSet = new Set<string>();
    songsForActiveTab.forEach((song) => {
      // Split compound genres if needed (e.g. "Pop/Rock" -> ["Pop", "Rock"])
      const parts = song.genre.split("/");
      parts.forEach((p) => genresSet.add(p.trim()));
    });
    return Array.from(genresSet).sort();
  }, [songsForActiveTab]);

  // Reset genre selection when changing decade tab if the previously selected genre is not available
  useEffect(() => {
    if (selectedGenre !== "All Genres" && !availableGenres.includes(selectedGenre)) {
      // Check if any compound genre contains it
      const matchExists = songsForActiveTab.some(song => 
        song.genre.toLowerCase().includes(selectedGenre.toLowerCase())
      );
      if (!matchExists) {
        setSelectedGenre("All Genres");
      }
    }
  }, [selectedDecade, availableGenres, selectedGenre, songsForActiveTab]);

  // Fetch YouTube playlist server-side
  const handlePlaylistSync = async (playlistIdOrUrl: string) => {
    setSyncStatus("syncing");
    setErrorMsg("");
    try {
      const response = await fetch(`/api/playlist?id=${encodeURIComponent(playlistIdOrUrl)}`);
      const data = await response.json();

      if (response.ok) {
        setPlaylistItems(data.items);
        setPlaylistTitle(data.title || "Synced YouTube Playlist");
        setSyncStatus("synced");
      } else {
        setErrorMsg(data.error || "Failed to sync YouTube playlist.");
        setSyncStatus("error");
      }
    } catch (err: any) {
      setErrorMsg("Network error. Could not reach playlist parser API.");
      setSyncStatus("error");
      console.error(err);
    }
  };

  // Import custom song lists manually
  const handleManualImport = (lines: string[]) => {
    const mockItems: PlaylistItem[] = lines.map((line, idx) => ({
      id: `manual_${idx}`,
      title: line,
      channelTitle: "", // no channel name for manual inputs
    }));

    setPlaylistItems(mockItems);
    setPlaylistTitle("Manually Imported List");
    setSyncStatus("synced");
  };

  // Clear synced playlist cache
  const handleClearSync = () => {
    setPlaylistItems([]);
    setPlaylistTitle("");
    setSyncStatus("idle");
    setErrorMsg("");
  };

  // Count matches in current tab
  const currentTabMatchesCount = useMemo(() => {
    if (playlistItems.length === 0) return 0;
    return songsForActiveTab.filter((song) =>
      isSongInPlaylist(song.title, song.artist, playlistItems, sensitivity)
    ).length;
  }, [songsForActiveTab, playlistItems, sensitivity]);

  // Apply filters: Search query, Genre, and Exclude Synced
  const filteredSongs = useMemo(() => {
    return songsForActiveTab.filter((song) => {
      // 1. Search Query filter (matches title, artist, or year)
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        q === "" ||
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.year.toString().includes(q);

      if (!matchQuery) return false;

      // 2. Genre filter
      const matchGenre =
        selectedGenre === "All Genres" ||
        song.genre.toLowerCase().includes(selectedGenre.toLowerCase());

      if (!matchGenre) return false;

      // 3. Exclude Synced filter
      if (excludeSynced && playlistItems.length > 0) {
        const isMatched = isSongInPlaylist(song.title, song.artist, playlistItems, sensitivity);
        if (isMatched) return false;
      }

      return true;
    });
  }, [songsForActiveTab, searchQuery, selectedGenre, excludeSynced, playlistItems, sensitivity]);

  const hasSyncedPlaylist = playlistItems.length > 0;

  return (
    <main className="container">
      <div className={styles.pageContainer}>
        {/* Header Section */}
        <header className={styles.header}>
          <h1 className={styles.titleGlow}>HitFinder</h1>
          <p className={styles.subtitle}>
            Discover number-one hits across the decades, sync your YouTube playlist, and exclude the tracks you already own to find new favorite tunes.
          </p>
          {selectedDecade === "🔥 Live Hits" && (
            <div className={styles.liveBadgeContainer}>
              <span className={styles.liveDot}></span>
              LIVE TOP 50 CHART ACTIVE
            </div>
          )}
        </header>

        {/* YouTube Sync Panel */}
        <PlaylistSync
          syncStatus={syncStatus}
          errorMsg={errorMsg}
          playlistTitle={playlistTitle}
          playlistItemsCount={playlistItems.length}
          onSync={handlePlaylistSync}
          onManualImport={handleManualImport}
          sensitivity={sensitivity}
          onSensitivityChange={setSensitivity}
          onClear={handleClearSync}
        />

        {/* Stats Summary Banner (Displays when playlist is synced) */}
        {hasSyncedPlaylist && (
          <div className={`${styles.statsBanner} animate-fade-in`}>
            <div className={`${styles.statCard} glass-panel`}>
              <span className={styles.statLabel}>Playlist Title</span>
              <span className={styles.statValue} style={{ fontSize: "18px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {playlistTitle}
              </span>
            </div>
            <div className={`${styles.statCard} glass-panel`}>
              <span className={styles.statLabel}>Synced Tracks</span>
              <span className={`${styles.statValue} styles.statValueCyan` + " " + styles.statValueCyan}>
                {playlistItems.length}
              </span>
            </div>
            <div className={`${styles.statCard} glass-panel`}>
              <span className={styles.statLabel}>Matched in Era</span>
              <span className={`${styles.statValue} styles.statValuePrimary` + " " + styles.statValuePrimary}>
                {currentTabMatchesCount} / {songsForActiveTab.length}
              </span>
            </div>
            <div className={`${styles.statCard} glass-panel`}>
              <span className={styles.statLabel}>New Discoveries</span>
              <span className={styles.statValue}>
                {songsForActiveTab.length - currentTabMatchesCount}
              </span>
            </div>
          </div>
        )}

        {/* Filtering Controls */}
        <Filters
          selectedDecade={selectedDecade}
          onDecadeChange={setSelectedDecade}
          selectedGenre={selectedGenre}
          onGenreChange={setSelectedGenre}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          genres={availableGenres}
          excludeSynced={excludeSynced}
          onExcludeSyncedChange={setExcludeSynced}
          totalCount={songsForActiveTab.length}
          filteredCount={filteredSongs.length}
          excludedCount={currentTabMatchesCount}
          hasSyncedPlaylist={hasSyncedPlaylist}
        />

        {/* Songs Grid */}
        <div className={styles.songsGrid}>
          {/* Loading state for Live Charts */}
          {selectedDecade === "🔥 Live Hits" && liveLoading ? (
            <div className={styles.loadingSection}>
              <div className={styles.spinner}></div>
              <h3 className={styles.emptyTitle}>Fetching Live Top Hits...</h3>
              <p className={styles.emptyText}>Accessing Apple Music global charts.</p>
            </div>
          ) : selectedDecade === "🔥 Live Hits" && liveError ? (
            <div className={styles.emptyState}>
              <svg
                className={styles.emptyIcon}
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <h3 className={styles.emptyTitle}>Could not load Live Charts</h3>
              <p className={styles.emptyText}>{liveError}</p>
              <button
                onClick={() => {
                  // retry loading
                  setLiveLoading(true);
                  setLiveError("");
                  fetch("/api/charts")
                    .then((res) => res.json())
                    .then((data) => {
                      if (data.success) setLiveHits(data.songs);
                      else setLiveError(data.error);
                    })
                    .catch(() => setLiveError("Network error re-fetching live charts."))
                    .finally(() => setLiveLoading(false));
                }}
                className="btn btn-secondary"
                style={{ marginTop: "10px" }}
              >
                Retry Fetching
              </button>
            </div>
          ) : filteredSongs.length === 0 ? (
            /* Empty State */
            <div className={styles.emptyState}>
              <svg
                className={styles.emptyIcon}
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <h3 className={styles.emptyTitle}>No songs match your criteria</h3>
              <p className={styles.emptyText}>
                {searchQuery
                  ? "Try expanding your search query or choosing another era."
                  : excludeSynced
                  ? "All songs in this category are already present in your YouTube playlist! Toggle off 'Exclude items in playlist' to see them again."
                  : "Try selecting a different genre or era."}
              </p>
            </div>
          ) : (
            /* Render Songs List */
            filteredSongs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                isMatched={isSongInPlaylist(song.title, song.artist, playlistItems, sensitivity)}
                hasSyncedPlaylist={hasSyncedPlaylist}
              />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
