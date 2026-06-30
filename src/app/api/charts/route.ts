import { NextResponse } from "next/server";

export async function GET() {
  try {
    const url = "https://rss.applemarketingtools.com/api/v2/us/music/most-played/50/songs.json";
    
    const response = await fetch(url, {
      next: { revalidate: 3600 }, // Cache the charts for 1 hour to reduce rate limits and speed up loads
    });

    if (!response.ok) {
      throw new Error(`Apple Music API returned status ${response.status}`);
    }

    const data = await response.json();
    const songs = data.feed?.results;

    if (!songs || !Array.isArray(songs)) {
      throw new Error("Invalid RSS feed response format");
    }

    const currentYear = new Date().getFullYear();

    const formattedSongs = songs.map((song: any) => {
      // Find the primary genre if available
      const genre = song.genres && song.genres[0] ? song.genres[0].name : "Chart/Pop";
      
      return {
        id: `live_${song.id}`,
        title: song.name || "Unknown Title",
        artist: song.artistName || "Unknown Artist",
        year: song.releaseDate ? new Date(song.releaseDate).getFullYear() : currentYear,
        decade: "Live Hits",
        genre: genre,
        artwork: song.artworkUrl100 || null, // High-quality 100x100 artwork
      };
    });

    return NextResponse.json({
      success: true,
      songs: formattedSongs,
    });
  } catch (error: any) {
    console.error("Error fetching live charts:", error);
    
    // Return empty array with error status, or soft error description so frontend doesn't crash
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || "Failed to fetch live charts. Using static data only.", 
        songs: [] 
      },
      { status: 500 }
    );
  }
}
