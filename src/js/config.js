// Design choices (see docs/art-direction.md). Numbers index into src/data/media.js.
// Cover image number per project.
export const covers = {
  tjartii: 10, besharp: 7, digitopia: 5, mapcore: 5,
  sheraa: 3, sliply: 1, nifas: 2, rubaiyat: 2,
};

export const featured = ['tjartii', 'besharp', 'digitopia', 'mapcore'];

// Which photograph appears where (see docs/media-inventory.md).
export const photos = {
  hero: ['radwa-portrait-2', 'radwa-portrait-3', 'radwa-portrait'], // change slowly on the hero set
  interview: 'radwa-portrait', // red curtain backdrop
  homeStory: 'radwa-portrait', // THE STORY BEHIND THE IDEAS on Home
  stayTuned: 'radwa-portrait-3', // not the photo shown above it on the same page
  profile: 'radwa-portrait-3',
  onSet: 'on-set',
  teaching: 'teaching-team',
  caller: 'radwa-portrait-2',
};
