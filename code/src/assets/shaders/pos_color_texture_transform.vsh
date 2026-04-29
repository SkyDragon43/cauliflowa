#version 300 es
precision highp float;

in vec3 vertexPosition;
in vec4 vertexColor;
in vec2 texCoord;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform vec4 ColorModulator;

uniform mat3 TextureMatrix;

out vec4 color;
out vec2 uv;

void main() {
    gl_Position = uProjectionMatrix * uModelViewMatrix * vec4(vertexPosition, 1);

    color = vertexColor * ColorModulator;

    uv = (TextureMatrix * vec3(texCoord, 1)).xy;
}