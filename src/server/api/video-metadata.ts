"use server";

/**
 * Utility to auto-detect video title from YouTube or Google Drive URLs.
 * Uses oEmbed API for YouTube (no API key needed).
 * Google Drive titles require public sharing; falls back to filename from URL.
 */

interface VideoMetadata {
  title: string;
  videoType: 'youtube' | 'google_drive';
}

function extractYoutubeId(url: string): string | null {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

function extractDriveFileId(url: string): string | null {
  const regex = /\/file\/d\/([^\/]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

function detectVideoType(url: string): 'youtube' | 'google_drive' | null {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('drive.google.com')) return 'google_drive';
  return null;
}

async function fetchYoutubeTitle(videoId: string): Promise<string> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return `YouTube Video (${videoId})`;
    const data = await res.json();
    return data.title || `YouTube Video (${videoId})`;
  } catch {
    return `YouTube Video (${videoId})`;
  }
}

async function fetchDriveTitle(fileId: string): Promise<string> {
  try {
    // Try fetching the Drive file page to extract title from HTML
    const url = `https://drive.google.com/file/d/${fileId}/view`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) return `Google Drive Video (${fileId.substring(0, 8)}...)`;
    const html = await res.text();
    // Extract title from <title> tag
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    if (titleMatch && titleMatch[1]) {
      // Remove " - Google Drive" suffix
      const title = titleMatch[1].replace(/\s*-\s*Google Drive\s*$/, '').trim();
      if (title && title !== 'Google Drive') return title;
    }
    return `Google Drive Video (${fileId.substring(0, 8)}...)`;
  } catch {
    return `Google Drive Video (${fileId.substring(0, 8)}...)`;
  }
}

export async function detectVideoMetadata(url: string): Promise<VideoMetadata | null> {
  const videoType = detectVideoType(url);
  if (!videoType) return null;

  if (videoType === 'youtube') {
    const videoId = extractYoutubeId(url);
    if (!videoId) return null;
    const title = await fetchYoutubeTitle(videoId);
    return { title, videoType };
  } else {
    const fileId = extractDriveFileId(url);
    if (!fileId) return null;
    const title = await fetchDriveTitle(fileId);
    return { title, videoType };
  }
}
