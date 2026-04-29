import { mat4, vec3 } from "gl-matrix";


export class MatrixStack {

    #stack: mat4[];

    #base: mat4;

    constructor(base: mat4) {
        this.#stack = new Array();
        this.#base = base;
    }

    public push(): void {
        this.#stack.push(mat4.clone(this.getMatrix()));
    }
    public pop(): mat4 {
        return this.#stack.pop() ?? this.#base;
    }


    public scale(x: number, y: number, z: number) {
        const mat = this.getMatrix();
        mat4.scale(mat, mat, vec3.fromValues(x, y, z));
        return this;
    }
    public translate(x: number, y: number, z: number) {
        const mat = this.getMatrix();
        mat4.translate(mat, mat, vec3.fromValues(x, y, z));
        return this;
    }
    public identity() {
        const mat = this.getMatrix();
        mat4.identity(mat);
        return this;
    }

    public getMatrix(): mat4 {
        return this.#stack[this.#stack.length - 1] ?? this.#base;
    }
}

export const MathUtil = {
    nextPowerOf2(x: number) {
        if (x <= 0) return 1;
        x--;
        x |= x >> 1;
        x |= x >> 2;
        x |= x >> 4;
        x |= x >> 8;
        x |= x >> 16;
        return x + 1;
    }
} as const