import React, { useState } from "react";
import styles from "./PlaylistSync.module.css";

interface PlaylistSyncProps {
  syncStatus: "idle" | "syncing" | "synced" | "error";
  errorMsg: string;
  playlistTitle: string;
  playlistItemsCount: number;
  onSync: (playlistIdOrUrl: string) => void;
  onManualImport: (lines: string[]) => void;
  sensitivity: "strict" | "loose";
  onSensitivityChange: (val: "strict" | "loose") => void;
  onClear: () => void;
}

export default function PlaylistSync({
  syncStatus,
  errorMsg,
  playlistTitle,
  playlistItemsCount,
  onSync,
  onManualImport,
  sensitivity,
  onSensitivityChange,
  onClear,
}: PlaylistSyncProps) {
  const [playlistInput, setPlaylistInput] = useState("");
  const [isManualMode, setIsManualMode] = useState(false);
  const [manualText, setManualText] = useState("");

  const handleSyncSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistInput.trim()) return;
    onSync(playlistInput);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = manualText
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    
    if (lines.length === 0) return;
    onManualImport(lines);
  };

  return (
    <div className={`${styles.syncPanel} glass-panel`}>
      <div className={styles.titleRow}>
        <h2 className={styles.panelTitle}>
          <svg
            className={`${styles.syncIcon} ${syncStatus === "syncing" ? styles.syncIconSyncing : ""}`}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
          </svg>
          Compare with YouTube Playlist
        </h2>
        <button
          className={styles.toggleManualBtn}
          onClick={() => {
            setIsManualMode(!isManualMode);
            onClear(); // Reset current sync state when switching modes
          }}
        >
          {isManualMode ? "Use YouTube Playlist Link" : "Or Paste Song List Manually"}
        </button>
      </div>

      {!isManualMode ? (
        /* YouTube URL / ID Sync Form */
        <form onSubmit={handleSyncSubmit} className={styles.inputGroup}>
          <input
            type="text"
            className={styles.urlInput}
            placeholder="Paste YouTube playlist link or ID (e.g. https://www.youtube.com/playlist?list=PL...)"
            value={playlistInput}
            onChange={(e) => setPlaylistInput(e.target.value)}
            disabled={syncStatus === "syncing"}
          />
          
          <select
            className={styles.selectSensitivity}
            value={sensitivity}
            onChange={(e) => onSensitivityChange(e.target.value as "strict" | "loose")}
            disabled={syncStatus === "syncing"}
          >
            <option value="loose">Loose Match (Fuzzy)</option>
            <option value="strict">Strict Match (Exact)</option>
          </select>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={syncStatus === "syncing" || !playlistInput.trim()}
          >
            {syncStatus === "syncing" ? "Syncing..." : "Sync Playlist"}
          </button>
        </form>
      ) : (
        /* Manual Song Title/Artist Import Form */
        <form onSubmit={handleManualSubmit} className={styles.manualWrapper}>
          <textarea
            className={styles.manualTextarea}
            placeholder="Paste list of songs or YouTube titles here (one per line, e.g.)&#10;The Beatles - Hey Jude&#10;Espresso - Sabrina Carpenter&#10;Dancing Queen"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <span className={styles.instructionsText}>
              Paste standard song titles. They will be normalized and fuzzy-matched against the database.
            </span>
            <div style={{ display: "flex", gap: "12px" }}>
              <select
                className={styles.selectSensitivity}
                value={sensitivity}
                onChange={(e) => onSensitivityChange(e.target.value as "strict" | "loose")}
              >
                <option value="loose">Loose Match (Fuzzy)</option>
                <option value="strict">Strict Match (Exact)</option>
              </select>
              <button
                type="submit"
                className="btn btn-accent"
                disabled={!manualText.trim()}
              >
                Import & Compare
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Sync Status Feedback messages */}
      {syncStatus === "synced" && (
        <div className={`${styles.statusMessage} styles.statusSuccess` + " " + styles.statusSuccess}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <span>
            Successfully synced: <strong>{playlistTitle}</strong> ({playlistItemsCount} songs found).
          </span>
          <button
            onClick={() => {
              onClear();
              setPlaylistInput("");
              setManualText("");
            }}
            className="btn btn-secondary"
            style={{ marginLeft: "auto", padding: "4px 10px", fontSize: "12px" }}
          >
            Clear Sync
          </button>
        </div>
      )}

      {syncStatus === "error" && (
        <div className={`${styles.statusMessage} ` + styles.statusError}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{errorMsg}</span>
          <button
            onClick={() => {
              setIsManualMode(true);
              onClear();
            }}
            className="btn btn-secondary"
            style={{ marginLeft: "auto", padding: "4px 10px", fontSize: "12px" }}
          >
            Use Manual Paste Fallback
          </button>
        </div>
      )}
    </div>
  );
}
