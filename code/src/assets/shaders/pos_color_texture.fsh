#version 300 es
precision highp float;

in vec2 uv;
in vec4 color;

uniform sampler2D Sampler;

out vec4 outColor;

void main() {
    //gl_FragColor = vec4(0.5, 1.0, 1.0, 1.0);
    outColor = color * texture(Sampler, uv);
    if (outColor.a < 0.1) {
        discard;
    }
}