#version 300 es
precision highp float;

in vec4 color;
out vec4 outColor;

void main() {
    //gl_FragColor = vec4(0.5, 1.0, 1.0, 1.0);
    outColor = color;
}