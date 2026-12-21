import { boot } from '../../shared/boot';
import { fitView } from '../../shared/view';
import { STATE_POINTS, STATE_POINTS_REDUCED } from './constants/sim';
import { drawFrame } from './draw/scene';
import { Player } from './player';
import { mountControls } from './ui/controls';
import { registerTools } from './webmcp';

const player = new Player();

await boot(player, {
  render: ({ canvas, ctx, reduced, hintY }) => {
    const frame = player.frame();
    drawFrame(ctx, fitView(canvas.width, canvas.height, frame.camera), frame, player.run, reduced ? STATE_POINTS_REDUCED : STATE_POINTS, {
      labels: player.labels,
      reduced,
      hintY,
    });
  },
  mount: ({ canvas }) => {
    mountControls(document.getElementById('ui')!, canvas, player);
    registerTools(player);
  },
});
