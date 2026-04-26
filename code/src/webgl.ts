import * as twgl from "twgl.js";


// Initialize resizing canvas
const canvas: HTMLCanvasElement = (function (): HTMLCanvasElement {
    let canvas: HTMLCanvasElement = document.createElement('canvas');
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

    return canvas;
})();
const gl: WebGL2RenderingContext = canvas.getContext('webgl2', {
    'antialias': false,
    'alpha': false
})!;

const vertexShaders = import.meta.glob<true, string, {default:string}>("./assets/shaders/*.vsh", {'query': '?raw', eager: true });
const fragmentShaders = import.meta.glob<true, string, {default:string}>("./assets/shaders/*.fsh", {'query': '?raw', eager: true });
const shaderCache = new Map<string, twgl.ProgramInfo>();

function getShader(name: string) {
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