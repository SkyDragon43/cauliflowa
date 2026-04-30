import { type mat4 } from 'gl-matrix';
import assets from '../../assets';
import type { Plant } from '../../garden/objects/plant';
import type { MatrixStack } from '../../math_util';
import spriteRenderer from '../sprite_renderer';

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function renderPlant(
  projection: mat4,
  matrixStrack: MatrixStack,
  obj: Plant,
) {
  const rng = mulberry32(obj.x * 37 + obj.y * 653);

  matrixStrack.translate(
    Math.floor((rng() - 0.5) * 0.5 * 16) / 16,
    Math.floor(((rng() - 0.5) * 0.5 - 0.5) * 16) / 16,
    0,
  );
  spriteRenderer.begin({
    projection,
    transformation: matrixStrack.getMatrix(),
  });

  const atlas = assets.getAtlas('tiles');
  const plantTexture = atlas.getTexture(`plants/${obj.plantType}`);
  const phase = Math.floor(obj.age * (plantTexture.meta!.grid![1] - 1));
  spriteRenderer.drawSubTexture(plantTexture.subtextures[phase], {
    x: 0,
    y: 0,
    w: 1,
    h: 1,
  });

  if (obj.dryTime < 80) {
    const water_bar = atlas.getTexture('water_bar');
    spriteRenderer.drawSubTexture(water_bar.subtextures[0], {
      x: 0,
      y: 0,
      w: 1,
      h: 1,
    });

    spriteRenderer.drawSubTexture(
      water_bar.subtextures[1],
      {
        x: 0,
        y: 0,
        w: obj.water,
        h: 1,
      },
      {
        src: { x: 0, y: 0, w: obj.water, h: 1 },
      },
    );
  }

  spriteRenderer.end();
}
