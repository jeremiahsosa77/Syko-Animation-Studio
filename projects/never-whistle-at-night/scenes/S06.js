import { create as inside } from "../shared/story.js";
// Rough shadow matte follows the sill and fans into three reaching fingers.
export async function create(options) {
  const v = await inside(options),
    canvas = options.canvas,
    ctx = canvas.getContext("2d");
  return {
    dispose: v.dispose,
    draw(f) {
      v.draw(f);
      if (f < 1192) return;
      const t = Math.min(1, (f - 1192) / 82);
      ctx.save();
      ctx.scale(canvas.width / 288, canvas.height / 512);
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(186,127,76,.068)";
      ctx.fillRect(0, 0, 288, 512);
      ctx.globalCompositeOperation = "source-over";
      ctx.filter = "blur(3px)";
      ctx.translate(144, 260 - 14 * t);
      ctx.scale(0.36 + t * 0.87, 0.19 + 2.02 * t);
      ctx.fillStyle = "rgba(0,3,7," + Math.min(0.94, t * 3) + ")";
      ctx.beginPath();
      ctx.moveTo(-54, 0);
      ctx.lineTo(47, 0);
      ctx.lineTo(49, 47);
      ctx.bezierCurveTo(88, 68, 113, 87, 101, 127);
      ctx.quadraticCurveTo(99, 100, 47, 83);
      ctx.bezierCurveTo(86, 151, 68, 165, 57, 178);
      ctx.quadraticCurveTo(66, 142, 24, 98);
      ctx.bezierCurveTo(41, 173, 22, 186, 6, 205);
      ctx.quadraticCurveTo(24, 140, -16, 94);
      ctx.bezierCurveTo(-41, 148, -66, 137, -67, 159);
      ctx.quadraticCurveTo(-83, 139, -48, 72);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  };
}
