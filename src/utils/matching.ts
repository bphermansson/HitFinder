export interface PlaylistItem {
  id: string;
  title: string;
  channelTitle?: string;
}

/**
 * Normalizes and cleans a string for comparison.
 * Removes common music video suffixes, text in parentheses/brackets, special characters, and excess spaces.
 */
export function cleanString(str: string): string {
  if (!str) return "";
  
  return str
    .toLowerCase()
    // Remove content inside parentheses (e.g., "(Official Music Video)", "(Lyrics)")
    .replace(/\([^)]*\)/g, "")
    // Remove content inside brackets (e.g., "[Official Audio]", "[HD]")
    .replace(/\[[^\]]*\]/g, "")
    // Replace featured artist indicators with space (e.g., "feat.", "ft.", "featuring")
    .replace(/\b(feat|ft|featuring|with|and|&)\b/gi, " ")
    // Remove all non-alphanumeric characters except spaces
    .replace(/[^a-z0-9\s]/g, " ")
    // Collapse multiple spaces into a single space
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Checks if a song is in the synced playlist.
 * Supports 'strict' (requires both artist and title keywords to be present)
 * and 'loose' (looks for title keywords or a soft overlap).
 */
export function isSongInPlaylist(
  songTitle: string,
  songArtist: string,
  playlistItems: PlaylistItem[],
  sensitivity: "strict" | "loose" = "loose"
): boolean {
  if (!playlistItems || playlistItems.length === 0) return false;

  const cleanTitle = cleanString(songTitle);
  const cleanArtist = cleanString(songArtist);

  // Extract keywords of length > 1 to avoid matching single letters
  const titleKeywords = cleanTitle.split(" ").filter((k) => k.length > 1);
  const artistKeywords = cleanArtist.split(" ").filter((k) => k.length > 1);

  if (titleKeywords.length === 0) return false;

  return playlistItems.some((item) => {
    const cleanPlaylistItemTitle = cleanString(item.title);
    const cleanChannelTitle = item.channelTitle ? cleanString(item.channelTitle) : "";

    // 1. Strict Mode: Requires ALL keywords from the title AND ALL keywords from the artist 
    // to be present in either the video title or the video channel name.
    if (sensitivity === "strict") {
      const hasArtist = artistKeywords.every(
        (keyword) =>
          cleanPlaylistItemTitle.includes(keyword) || cleanChannelTitle.includes(keyword)
      );
      const hasTitle = titleKeywords.every((keyword) =>
        cleanPlaylistItemTitle.includes(keyword)
      );
      
      // For very short artist names (like "U2" or "a-ha") that might get cleaned away or are short,
      // allow fallback if artist keywords are empty
      const artistMatch = artistKeywords.length === 0 ? true : hasArtist;

      return artistMatch && hasTitle;
    }

    // 2. Loose Mode (Default): Checks if title keywords are fully present.
    // Also does a soft check on artist name. If the artist is present, it's a match.
    // If artist is not present but the title is an exact clean match, it also flags it.
    const hasTitle = titleKeywords.every((keyword) =>
      cleanPlaylistItemTitle.includes(keyword)
    );

    if (hasTitle) {
      // If we match all title keywords, do we match at least one keyword of the artist?
      // Or is the title very long and distinct?
      if (artistKeywords.length === 0) return true;
      
      const hasSomeArtist = artistKeywords.some(
        (keyword) =>
          cleanPlaylistItemTitle.includes(keyword) || cleanChannelTitle.includes(keyword)
      );

      // If artist is matched or if the video title contains both, return true
      if (hasSomeArtist) return true;
      
      // Fallback: If title matches exactly (no extra words besides common fillers),
      // we can consider it a loose match
      const titleWordsInItem = cleanPlaylistItemTitle.split(" ").filter(w => w.length > 1);
      const difference = titleWordsInItem.filter(w => !titleKeywords.includes(w));
      // If very few words differ, let's count it
      if (difference.length <= 2) return true;
    }

    return false;
  });
}
