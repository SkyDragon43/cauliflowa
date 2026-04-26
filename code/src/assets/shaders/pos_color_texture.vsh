#version 300 es
precision highp float;

in vec4 vertexPosition;
in vec4 vertexColor;
in vec2 texCoord;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

out vec4 color;
out vec2 uv;

void main() {
    gl_Position = uProjectionMatrix * uModelViewMatrix * vertexPosition;

    color = vertexColor;

    uv = texCoord;
}