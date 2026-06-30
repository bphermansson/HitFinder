import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const playlistInput = searchParams.get("id");

    if (!playlistInput) {
      return NextResponse.json(
        { error: "Playlist ID or URL is required" },
        { status: 400 }
      );
    }

    // Extract playlist ID from URL if a full URL was provided
    let playlistId = playlistInput.trim();
    if (playlistId.includes("youtube.com") || playlistId.includes("youtu.be")) {
      const match = playlistId.match(/[?&]list=([^#\&\?]+)/);
      if (match) {
        playlistId = match[1];
      } else {
        return NextResponse.json(
          { error: "Invalid YouTube playlist URL format. Could not find 'list=' parameter." },
          { status: 400 }
        );
      }
    }

    // Fetch the public playlist page from YouTube with standard browser headers
    const url = `https://www.youtube.com/playlist?list=${playlistId}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 60 }, // Cache response for 1 minute
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch YouTube playlist (Status ${response.status})` },
        { status: response.status }
      );
    }

    const html = await response.text();

    // Find the ytInitialData variable
    const ytInitialDataMarker = "ytInitialData = ";
    const startIdx = html.indexOf(ytInitialDataMarker);
    if (startIdx === -1) {
      return NextResponse.json(
        { error: "Could not retrieve playlist data. The playlist might be private or blocked." },
        { status: 404 }
      );
    }

    // Balance braces to extract the JSON object cleanly
    const jsonStartIdx = html.indexOf("{", startIdx);
    if (jsonStartIdx === -1) {
      return NextResponse.json(
        { error: "Failed to locate JSON start within playlist page." },
        { status: 500 }
      );
    }

    let braceCount = 0;
    let jsonEndIdx = -1;
    for (let i = jsonStartIdx; i < html.length; i++) {
      if (html[i] === "{") {
        braceCount++;
      } else if (html[i] === "}") {
        braceCount--;
        if (braceCount === 0) {
          jsonEndIdx = i + 1;
          break;
        }
      }
    }

    if (jsonEndIdx === -1) {
      return NextResponse.json(
        { error: "Failed to parse playlist JSON. Unbalanced brackets." },
        { status: 500 }
      );
    }

    const jsonString = html.substring(jsonStartIdx, jsonEndIdx);
    let ytData;
    try {
      ytData = JSON.parse(jsonString);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse ytInitialData JSON structure." },
        { status: 500 }
      );
    }

    // Traverse the JSON to get the videos list
    // Check both standard two-column and single-column structures
    let contents =
      ytData.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer
        ?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer
        ?.contents?.[0]?.playlistVideoListRenderer?.contents;

    if (!contents) {
      contents =
        ytData.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]
          ?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]
          ?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer
          ?.contents;
    }

    if (!contents || !Array.isArray(contents)) {
      return NextResponse.json(
        { error: "No video contents found. Please verify that this is a public playlist." },
        { status: 404 }
      );
    }

    // Map the playlist items
    const playlistItems = contents
      .map((item: any) => {
        const renderer = item.playlistVideoRenderer;
        if (!renderer) return null;

        return {
          id: renderer.videoId || "",
          title: renderer.title?.runs?.[0]?.text || renderer.title?.simpleText || "Unknown Title",
          channelTitle:
            renderer.shortBylineText?.runs?.[0]?.text ||
            renderer.shortBylineText?.simpleText ||
            "Unknown Channel",
        };
      })
      .filter((item: any) => item !== null && item.id !== "");

    return NextResponse.json({
      playlistId,
      title: ytData.metadata?.playlistMetadataRenderer?.title || "Synced Playlist",
      items: playlistItems,
    });
  } catch (error: any) {
    console.error("Scraping playlist error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred while parsing the playlist." },
      { status: 500 }
    );
  }
}
