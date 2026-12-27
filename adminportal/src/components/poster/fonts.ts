/** Archivo in two widths. A canvas cannot set the width of a variable font everywhere, so each width gets its own name. */
export const WIDE = 'Gig Poster Wide';
export const PLAIN = 'Gig Poster Plain';

let loading: Promise<void> | undefined;

export const loadFonts = () => {
  loading ??= (async () => {
    const file = `url(${new URL('../../theme/fonts/archivo.woff2', import.meta.url).href})`;
    const faces = [
      new FontFace(WIDE, file, { weight: '100 900', stretch: '122%' }),
      new FontFace(PLAIN, file, { weight: '100 900', stretch: '104%' }),
    ];
    await Promise.all(faces.map((face) => face.load()));
    faces.forEach((face) => document.fonts.add(face));
  })().catch((error) => {
    // The poster still works with the computer's own letters
    console.error('The poster font could not be loaded', error);
  });
  return loading;
};
