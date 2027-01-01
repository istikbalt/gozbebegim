const KINDS = {
  jpg: { ext: ".jpg", mime: "image/jpeg", type: "Image" },
  png: { ext: ".png", mime: "image/png", type: "Image" },
  gif: { ext: ".gif", mime: "image/gif", type: "Image" },
  webp: { ext: ".webp", mime: "image/webp", type: "Image" },
  mp4: { ext: ".mp4", mime: "video/mp4", type: "Video" },
  mov: { ext: ".mov", mime: "video/quicktime", type: "Video" },
  webm: { ext: ".webm", mime: "video/webm", type: "Video" },
  webmAudio: { ext: ".webm", mime: "audio/webm", type: "Audio" },
  m4a: { ext: ".m4a", mime: "audio/mp4", type: "Audio" },
  mp3: { ext: ".mp3", mime: "audio/mpeg", type: "Audio" },
  wav: { ext: ".wav", mime: "audio/wav", type: "Audio" }
};

// Tarayıcıların gösteremediği fotoğraf biçimleri de ftyp kutusuyla başlar
const IMAGE_BRANDS = new Set(["heic", "heix", "heim", "heis", "hevc", "hevx", "mif1", "msf1", "avif", "avis"]);

// Dosyanın ilk baytlarından türünü bulur; desteklenmiyorsa null döner
function detectMedia(buffer, claimedMime = "") {
  if (!buffer || buffer.length < 12) return null;
  const text = (start, end) => buffer.toString("latin1", start, end);
  const isAudio = claimedMime.startsWith("audio/");

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return KINDS.jpg;
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return KINDS.png;
  if (text(0, 4) === "GIF8") return KINDS.gif;
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return KINDS.webp;
  if (text(0, 4) === "RIFF" && text(8, 12) === "WAVE") return KINDS.wav;
  if (buffer.readUInt32BE(0) === 0x1a45dfa3) return isAudio ? KINDS.webmAudio : KINDS.webm;
  if (text(4, 8) === "ftyp") {
    const brand = text(8, 12);
    if (IMAGE_BRANDS.has(brand)) return null;
    if (brand === "qt  ") return KINDS.mov;
    return brand.startsWith("M4A") || isAudio ? KINDS.m4a : KINDS.mp4;
  }
  if (["moov", "mdat", "wide"].includes(text(4, 8))) return KINDS.mov;
  if (text(0, 3) === "ID3" || (buffer[0] === 0xff && [0xfb, 0xfa, 0xf3, 0xf2].includes(buffer[1]))) return KINDS.mp3;
  return null;
}

module.exports = { detectMedia };
