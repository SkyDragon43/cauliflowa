#version 300 es
precision highp float;

// Attributes from vertex shader
in vec2 uv;
in vec4 color;

// Texture sampler
uniform sampler2D Sampler;

// The resulting color
out vec4 outColor;

void main() {
    outColor = color * texture(Sampler, uv);
    if (outColor.a < 0.1) {
        discard;
    }
}