import { mat4 } from "gl-matrix";
import * as twgl from "twgl.js";
import fragmentSource from "./assets/shaders/fragment.glsl?raw";
import vertexSource from "./assets/shaders/vertex.glsl?raw";


export class GardenGame {
    static readonly FPS: number = 60;
    static readonly FRAME_MS: number = 1000 / GardenGame.FPS;
    
    previousUpdateTimestamp: number;
    
    readonly #element: HTMLDivElement;
    readonly #canvas: HTMLCanvasElement;
    readonly #gl: WebGL2RenderingContext;

    readonly shaderProgram: twgl.ProgramInfo;

    constructor(game: HTMLDivElement) {

        this.previousUpdateTimestamp = 0;

        this.#element = game;
        this.#canvas = this.setupCanvas();

        this.#gl = this.#canvas.getContext("webgl2")!;
        this.shaderProgram = twgl.createProgramInfo(this.#gl, [vertexSource, fragmentSource]);
    }

    private setupCanvas(): HTMLCanvasElement {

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

        //Add canvas to the main element
        this.#element.appendChild(canvas);

        return canvas;
    }


    private update() {

    }
    private draw() {
        const width = this.#gl.canvas.width;
        const height = this.#gl.canvas.height;

        this.#gl.clearColor(1.0, 0.5, 0.5, 1.0);
        this.#gl.clearDepth(1.0);
        this.#gl.enable(this.#gl.DEPTH_TEST);
        this.#gl.clear(this.#gl.COLOR_BUFFER_BIT | this.#gl.DEPTH_BUFFER_BIT);
        
        const projectionMatrix = mat4.create();

        mat4.ortho(projectionMatrix, 0, width, height, 0, -20, 20);

        const modelViewMatrix = mat4.create();

        const uniforms = {
            uModelViewMatrix: modelViewMatrix,
            uProjectionMatrix: projectionMatrix
        };
        
        this.#gl.viewport(0, 0, width, height);
        this.#gl.useProgram(this.shaderProgram.program);
        
        const arrays = {
            vertexPosition: {numComponents:3, data:[0, 0, 0, 100, 0, 0, 0, 100, 0]},
            vertexColor: {numComponents:4, data:[1,0,0,1,0,1,0,1,0,0,1,1]}
        };
        const bufferInfo = twgl.createBufferInfoFromArrays(this.#gl, arrays);
        twgl.setUniforms(this.shaderProgram, uniforms);
        twgl.setBuffersAndAttributes(this.#gl, this.shaderProgram, bufferInfo);
        twgl.drawBufferInfo(this.#gl, bufferInfo);
                
    }



    

    private frame(timestampMilis: number) {
        let delta = timestampMilis - this.previousUpdateTimestamp;
        if (delta > GardenGame.FRAME_MS) {

            this.update();
            
            // synchronize timestamps
            this.previousUpdateTimestamp = timestampMilis - (delta % GardenGame.FRAME_MS);
        }

        this.draw();

        // schedule next frame
        window.requestAnimationFrame((t) => this.frame(t));
    }

    /**
     * Starts the main game loop.
     */
    public start() {
        window.requestAnimationFrame((t) => this.frame(t));
    }
}