/** Uploaded pictures are served from /media/<id>; ids never repeat, so they can be cached forever. */
export const MEDIA_MAX = 1_500_000;
export const MEDIA_TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif' };
/** Customer font files (Design Studio): only accepted by the studio upload route. */
export const FONT_TYPES: Record<string, string> = { 'font/ttf': 'ttf', 'font/otf': 'otf', 'font/woff': 'woff', 'font/woff2': 'woff2' };
export const MEDIA_ID = /^[a-f0-9]{16}\.(webp|png|jpg|gif|ttf|otf|woff|woff2)$/;
