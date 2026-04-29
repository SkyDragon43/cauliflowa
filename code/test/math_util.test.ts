import { mat4 } from "gl-matrix";
import { assert, describe, expect, test } from "vitest";
import "../src/math_util";
import { MathUtil, MatrixStack } from "../src/math_util";

test("test next power of two", () => {
    expect(MathUtil.nextPowerOf2(0)).toBe(1);
    expect(MathUtil.nextPowerOf2(1)).toBe(1);
    expect(MathUtil.nextPowerOf2(2)).toBe(2);

    expect(MathUtil.nextPowerOf2(33)).toBe(64);
    expect(MathUtil.nextPowerOf2(64)).toBe(64);
    expect(MathUtil.nextPowerOf2(65)).toBe(128)
    
    expect(MathUtil.nextPowerOf2(534)).toBe(1024);;
})

describe("matrix stack tests", () => {


    test("Test initial matrix", () => {
        const matrices = new MatrixStack(mat4.create());
        assert.isTrue(mat4.equals(matrices.getMatrix(), mat4.create()));

        matrices.scale(2,2,2);
        assert.isTrue(mat4.equals(matrices.getMatrix(), mat4.fromValues(
            2, 0, 0, 0, // scale x
            0, 2, 0, 0, // scale y
            0, 0, 2, 0, // scale z
            0, 0, 0, 1
        )));

        const popped = matrices.pop();
        assert.equal(matrices.getMatrix(), popped);
    })

    test.todo("Push matrix", () => {

    })


})