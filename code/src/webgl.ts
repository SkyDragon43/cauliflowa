import * as twgl from "twgl.js";


interface HTMLGameCanvas extends HTMLCanvasElement {
    readonly hovered: boolean;
}
// Initialize resizing canvas
const canvas: HTMLGameCanvas = (function (): HTMLGameCanvas {
    const canvas: HTMLGameCanvas = document.createElement('canvas') as HTMLGameCanvas;
    //set id of canvas
    canvas.id = "canvas";

    //Set initial size of canvas to whole window
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    //Resize canvas when window resizes
    addEventListener('resize', (_) => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    const mutableCanvas = canvas as { hovered: boolean };
    mutableCanvas.hovered = false;
    canvas.addEventListener('mouseenter', (_) => {
        mutableCanvas.hovered = true;
    });
    canvas.addEventListener('mouseleave', (_) => {
        mutableCanvas.hovered = false;
    });

    return canvas as HTMLGameCanvas;
})();
const gl: WebGL2RenderingContext = canvas.getContext('webgl2', {
    'antialias': false,
    'alpha': false
})!;

const vertexShaders = import.meta.glob<true, string, {default:string}>("./assets/shaders/*.vsh", {'query': '?raw', eager: true });
const fragmentShaders = import.meta.glob<true, string, {default:string}>("./assets/shaders/*.fsh", {'query': '?raw', eager: true });
const shaderCache = new Map<string, twgl.ProgramInfo>();

const RenderType = {
    POS_COLOR_TEXTURE: 'pos_color_texture',
    POS_COLOR: 'pos_color',
    POS_COLOR_TEXTURE_TRANSFORM: 'pos_color_texture_transform',
} as const
export type RenderType = typeof RenderType[keyof typeof RenderType] 

function getShader(name: RenderType) {
    if (name in shaderCache) {
        return shaderCache.get(name)!;
    }
    let vertex = vertexShaders[`./assets/shaders/${name}.vsh`];
    let fragment = fragmentShaders[`./assets/shaders/${name}.fsh`];

    let program = twgl.createProgramInfo(gl, [vertex.default, fragment.default]);
    shaderCache.set(name, program);
    return program;
}


export default { getShader, gl, canvas }