import { mat4 } from 'gl-matrix';
import { assert, describe, expect, test } from 'vitest';
import '../src/math_util';
import { MathUtil, MatrixStack } from '../src/math_util';

test('test next power of two', () => {
  expect(MathUtil.nextPowerOf2(0)).toBe(1);
  expect(MathUtil.nextPowerOf2(1)).toBe(1);
  expect(MathUtil.nextPowerOf2(2)).toBe(2);

  expect(MathUtil.nextPowerOf2(33)).toBe(64);
  expect(MathUtil.nextPowerOf2(64)).toBe(64);
  expect(MathUtil.nextPowerOf2(65)).toBe(128);

  expect(MathUtil.nextPowerOf2(534)).toBe(1024);
});

describe('matrix stack tests', () => {
  test('Test initial matrix', () => {
    const matrices = new MatrixStack(mat4.create());
    assert.isTrue(mat4.equals(matrices.getMatrix(), mat4.create()));

    matrices.scale(2, 2, 2);
    assert.isTrue(
      mat4.equals(
        matrices.getMatrix(),
        mat4.fromValues(
          2,
          0,
          0,
          0, // scale x
          0,
          2,
          0,
          0, // scale y
          0,
          0,
          2,
          0, // scale z
          0,
          0,
          0,
          1,
        ),
      ),
    );

    const popped = matrices.pop();
    assert.equal(matrices.getMatrix(), popped);
  });

  test('Push/Pop matrix', () => {
    const base = mat4.create();
    const matrices = new MatrixStack(base);

    matrices.push();

    const pushed = matrices.getMatrix();

    const popped = matrices.pop();

    assert.strictEqual(pushed, popped);
    assert.strictEqual(matrices.pop(), base);
    assert.strictEqual(matrices.pop(), base);
  });

  test('Scale matrices', () => {
    const matrices = new MatrixStack(mat4.create());
    matrices.push();

    matrices.scale(2, 2, 2);

    const popped = matrices.pop();

    const temp = mat4.create();
    assert.isTrue(mat4.exactEquals(popped, mat4.scale(temp, temp, [2, 2, 2])));
    assert.isTrue(mat4.exactEquals(matrices.getMatrix(), mat4.create()));
  });

  test('Translate matrices', () => {
    const matrices = new MatrixStack(mat4.create());
    matrices.push();

    matrices.translate(3, 2, 1);

    const popped = matrices.pop();

    const temp = mat4.create();
    assert.isTrue(
      mat4.exactEquals(popped, mat4.translate(temp, temp, [3, 2, 1])),
    );
    assert.isTrue(mat4.exactEquals(matrices.getMatrix(), mat4.create()));
  });
});
