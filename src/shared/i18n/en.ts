/** The texts every explanation shares, in English; the other languages follow this shape. */
export const en = {
  controls: {
    play: 'Play or pause (space)',
    restart: 'Restart',
    previous: 'Previous scene',
    next: 'Next scene',
    speed: 'Speed',
    fullscreen: 'Fullscreen',
    about: 'About this animation',
    close: 'Close',
    language: 'Language',
    explanations: 'More explanations',
  },
  readMore: 'Read more',
  seconds: 's',
  titles: {
    reasoning: 'Chain-of-thought vs latent reasoning',
    'dense-vs-moe': 'Dense vs mixture of experts',
    abliteration: 'Abliteration: removing refusal',
  },
};

export type Common = typeof en;
