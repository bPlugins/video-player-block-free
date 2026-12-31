/**
 * SubRip (.srt) subtitles for self-hosted videos.
 *
 * Browsers only read WebVTT in a <track>, so an .srt file (which WordPress lets
 * you upload to the Media Library) showed nothing. The file is converted in the
 * browser, before the player starts, and handed to the <track> as a blob.
 * .vtt files are left alone.
 */

export const isSrt = (src) => /\.srt(?:[?#]|$)/i.test(src || "");

// SRT and VTT differ in the header and the millisecond separator (00:00:01,500
// vs 00:00:01.500). Cue numbers are valid VTT cue identifiers, so they stay.
export const srtToVtt = (srt) =>
  "WEBVTT\n\n" +
  String(srt)
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/(\d{1,2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2")
    .trim() +
  "\n";

// A .vtt file on another host: the browser reads it only when the whole player asks
// for CORS, and then the video's host has to allow it too. Without such a file the
// player must not ask, or a video host without CORS headers is refused.
export const isForeignVtt = (src) => !isSrt(src) && isForeign(src);

export const isForeign = (src) => {
  if (!src) return false;
  try {
    return new URL(src, document.baseURI).origin !== window.location.origin;
  } catch (e) {
    return false;
  }
};

export const corsProps = (captions) =>
  Array.isArray(captions) && captions.some((cap) => isForeignVtt(cap?.src)) ? { crossOrigin: "anonymous" } : {};

export const convertSrtTracks = async (videoNode) => {
  if (!videoNode?.querySelectorAll) return;
  const tracks = [...videoNode.querySelectorAll("track")].filter((track) =>
    isSrt(track.getAttribute("src")),
  );

  await Promise.all(
    tracks.map(async (track) => {
      try {
        const response = await fetch(track.getAttribute("src"), {
          credentials: "same-origin",
        });
        if (!response.ok) return;
        const vtt = srtToVtt(await response.text());
        track.src = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
      } catch (error) {
        // Unreachable file or a host without CORS: the video still plays,
        // just without these subtitles, as before.
      }
    }),
  );
};
