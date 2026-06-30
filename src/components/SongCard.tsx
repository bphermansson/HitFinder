import React from "react";
import styles from "./SongCard.module.css";
import { Song } from "../data/hits";

interface SongCardProps {
  song: Song & { artwork?: string | null };
  isMatched: boolean;
  hasSyncedPlaylist: boolean;
}

export default function SongCard({ song, isMatched, hasSyncedPlaylist }: SongCardProps) {
  // Generate a premium gradient background based on the song's genre
  const getGenreGradient = (genre: string) => {
    const g = genre.toLowerCase();
    if (g.includes("pop") || g.includes("dance")) {
      return "linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)"; // Pink to Violet
    }
    if (g.includes("rock") || g.includes("grunge") || g.includes("metal")) {
      return "linear-gradient(135deg, #ef4444 0%, #1e1b4b 100%)"; // Red to Dark Purple
    }
    if (g.includes("r&b") || g.includes("soul") || g.includes("funk")) {
      return "linear-gradient(135deg, #f59e0b 0%, #6b21a8 100%)"; // Amber to Purple
    }
    if (g.includes("hip-hop") || g.includes("rap")) {
      return "linear-gradient(135deg, #f97316 0%, #10b981 100%)"; // Orange to Emerald
    }
    if (g.includes("alt") || g.includes("indie")) {
      return "linear-gradient(135deg, #06b6d4 0%, #4f46e5 100%)"; // Cyan to Indigo
    }
    return "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"; // Default Blue gradient
  };

  const gradient = getGenreGradient(song.genre);
  
  // Format query parameters for YouTube Music and YouTube search
  const searchQuery = encodeURIComponent(`${song.artist} - ${song.title}`);
  const ytMusicUrl = `https://music.youtube.com/search?q=${searchQuery}`;
  const ytUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

  return (
    <div className={styles.card}>
      {/* Artwork or Gradient Placeholder */}
      <div className={styles.artworkWrapper}>
        {song.artwork ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={song.artwork}
            alt={`${song.title} album art`}
            className={styles.artworkImg}
            loading="lazy"
          />
        ) : (
          <div className={styles.gradientPlaceholder} style={{ background: gradient }}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
          </div>
        )}
      </div>

      {/* Song Info */}
      <div className={styles.songInfo}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
          <h3 className={styles.songTitle} title={song.title}>
            {song.title}
          </h3>
          {/* Mobile indicator layout fallback, but desktop is positioned absolute */}
        </div>
        <p className={styles.songArtist} title={song.artist}>
          {song.artist}
        </p>
        <div className={styles.badgeRow}>
          <span className={`${styles.badge} ${styles.badgeDecade}`}>
            {song.decade === "Live Hits" ? `Live #${song.id.split("_")[2] || ""}` : song.decade}
          </span>
          <span className={`${styles.badge} ${styles.badgeGenre}`}>{song.genre}</span>
          <span className={`${styles.badge} ${styles.badgeGenre}`} style={{ opacity: 0.8 }}>
            {song.year}
          </span>
        </div>
      </div>

      {/* Status Badges (If comparison is active) */}
      {hasSyncedPlaylist && (
        <div className={styles.statusIndicator}>
          {isMatched ? (
            <span className={`${styles.statusBadge} ${styles.statusMatched}`}>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              In Playlist
            </span>
          ) : (
            <span className={`${styles.statusBadge} ${styles.statusNew}`}>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
              </svg>
              New
            </span>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className={styles.actionsColumn}>
        <a
          href={ytMusicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.ytMusicBtn}
          title="Search on YouTube Music"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="none"
          >
            {/* Play Button Icon */}
            <polygon points="10 8 16 12 10 16 10 8"></polygon>
            <path
              fillRule="evenodd"
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
            />
          </svg>
        </a>
        <a
          href={ytUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.ytSearchBtn}
          title="Search on standard YouTube"
        >
          <svg
            width="16"
            height="16"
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
        </a>
      </div>
    </div>
  );
}
