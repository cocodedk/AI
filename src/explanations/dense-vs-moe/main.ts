import { boot } from '../../shared/boot';
import { Playback } from '../../shared/playback';
import { mountBar } from '../../shared/ui/bar';
import { fitView, WIDE_CAMERA } from '../../shared/view';
import { playbackTools, registerTools } from '../../shared/webmcp';
import { DESCRIPTION, INFO } from './about';
import { LOOP_SECONDS, SCENES } from './constants/timing';
import { drawFrame } from './draw/scene';
import { buildFrame, settled } from './frame';
import { S } from './i18n';

const playback = new Playback(SCENES, LOOP_SECONDS);

await boot(playback, {
  render: ({ canvas, ctx, reduced, hintY }) => {
    const frame = buildFrame(reduced ? settled(playback.t) : playback.t);
    // The camera never moves in this explanation.
    drawFrame(ctx, fitView(canvas.width, canvas.height, WIDE_CAMERA), frame, hintY);
  },
  mount: ({ reduced }) => {
    // With reduced motion the visitor steps through the scenes, each shown settled.
    if (reduced) playback.setPlaying(false);
    mountBar(document.getElementById('ui')!, playback, {
      id: 'dense-vs-moe',
      scenes: S.scenes,
      extras: [],
      info: INFO,
    });
    registerTools(playbackTools(playback, DESCRIPTION));
  },
});
