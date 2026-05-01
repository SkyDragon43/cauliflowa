import { assert, describe, expect, test } from 'vitest';
import util, { Color, Rectangle, Vector2 } from '../src/rendering/util';

describe('Render util tests', () => {
  test('Test is color', () => {
    assert.isTrue(util.isColor({ r: 0, g: 0, b: 0, a: 0 }));
    assert.isTrue(util.isColor([0, 0, 0, 3]));
    assert.isTrue(util.isColor({ r: 0, g: 0, b: 0, a: 0, hello: 0 }));

    assert.isFalse(util.isColor({ r: 0, g: 0, a: 0 }));
    assert.isFalse(util.isColor([0, 0, 0]));
    assert.isFalse(util.isColor([0, 0, 0, 1, 2]));

    assert.isFalse(util.isColor([0, 0, 'a', 0]));
    assert.isFalse(util.isColor({ r: 0, g: 'a', b: 0, a: 0 }));

    assert.isFalse(util.isColor(undefined));
    assert.isFalse(util.isColor(null));
  });

  test('Test get color components', () => {
    const color: Color = { r: 0, g: 1, b: 1, a: 1 };

    expect(util.getRGBA(color)).toStrictEqual({ r: 0, g: 1, b: 1, a: 1 });

    const color2: Color = [1, 0, 0, 1];

    expect(util.getRGBA(color2)).toStrictEqual({ r: 1, g: 0, b: 0, a: 1 });
  });

  test('Test is rectangle', () => {
    assert.isTrue(util.isRectangle({ x: 0, y: 0, w: 3, h: 2 }));
    assert.isTrue(util.isRectangle({ x: 0, y: 0, w: 3, h: 2, extra: 1 }));

    assert.isFalse(util.isRectangle({ x: 0, y: 0, w: 3 }));
    assert.isFalse(util.isRectangle({ x: 0, y: 0, w: 3, h: 'no' }));
  });

  test('Test get position', () => {
    const vector0: Vector2 = { x: 1, y: 2 };

    expect(util.getXY(vector0)).toStrictEqual({ x: 1, y: 2 });

    const vector1: Vector2 = [1, 0];

    expect(util.getXY(vector1)).toStrictEqual({ x: 1, y: 0 });

    const rect0: Rectangle = { x: 1, y: 1, w: 0, h: 0 };

    expect(util.getXY(rect0)).toMatchObject({ x: 1, y: 1 });
  });

  test('Test is vector 2', () => {
    assert.isTrue(util.isVector2({ x: 0, y: 10 }));
    assert.isTrue(util.isVector2({ x: 0, y: 0, w: 3, h: 2, extra: 1 }));

    assert.isFalse(util.isVector2({ x: 0, y: 'h' }));
    assert.isFalse(util.isVector2({ x: 0 }));

    assert.isTrue(util.isVector2([1, 2]));

    assert.isFalse(util.isVector2([1]));
    assert.isFalse(util.isVector2([1, 'a']));
    assert.isFalse(util.isVector2([1, 2, 3]));
  });
});
