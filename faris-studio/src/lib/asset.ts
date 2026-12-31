const stamp = process.env.ASSET_STAMP;

/**
 * The address of board art, a photo, a sticker or a sound, with the release's stamp (see next.config.ts), so a changed file is never
 * mistaken for the copy a browser saved earlier. Use it wherever one is shown. In CSS, write a relative url() instead: the
 * build stamps those itself. Every other path comes back as it is.
 */
export const asset = (path: string) => (stamp && /^\/(board|photos|stickers|audio)\//.test(path) ? `${path}?v=${stamp}` : path);
