#version 300 es
precision highp float;

in vec4 vertexPosition;
in vec4 vertexColor;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform vec4 ColorModulator;

out vec4 color;

void main() {
    gl_Position = uProjectionMatrix * uModelViewMatrix * vertexPosition;

    color = vertexColor * ColorModulator;
}