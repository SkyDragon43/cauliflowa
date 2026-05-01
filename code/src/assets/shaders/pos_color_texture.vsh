#version 300 es
precision highp float;

// Vertex attributes
in vec3 vertexPosition;
in vec4 vertexColor;
in vec2 texCoord;

// Uniforms
uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

// Attributes to pass to the fragment shader
out vec4 color;
out vec2 uv;

void main() {
    gl_Position = uProjectionMatrix * uModelViewMatrix * vec4(vertexPosition, 1);

    color = vertexColor;

    uv = texCoord;
}