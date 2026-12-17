/*{
  "ISFVSN": "2",
  "CATEGORIES": ["Generator"],
  "DESCRIPTION": "Dead Air stream opener. A transmission from the painted tower reveals the title, then holds on a living desert. Set Intro seconds to zero to start on the hold.",
  "IMPORTED": {
    "poster": {"PATH": "dead-air-youtube-thumbnail.jpg"}
  },
  "INPUTS": [
    {"NAME": "spectrum", "TYPE": "audioFFT", "MAX": 512},
    {"NAME": "introSeconds", "LABEL": "Intro seconds", "TYPE": "float", "DEFAULT": 5.0, "MIN": 0.0, "MAX": 20.0},
    {"NAME": "musicGain", "LABEL": "Music response", "TYPE": "float", "DEFAULT": 1.0, "MIN": 0.0, "MAX": 3.0},
    {"NAME": "motion", "LABEL": "Ambient motion", "TYPE": "float", "DEFAULT": 1.0, "MIN": 0.0, "MAX": 2.0}
  ],
  "PASSES": [
    {"TARGET": "envelope", "WIDTH": "1", "HEIGHT": "1", "PERSISTENT": true, "FLOAT": true},
    {}
  ]
}*/

// Positions are in the painting's coordinates, measured from its lower left.
const vec2 tower = vec2(0.312, 0.882);
const vec2 ember = vec2(0.946, 0.406);
const vec2 aspect = vec2(16.0 / 9.0, 1.0);

float spectrumAt(float x) {
    return IMG_NORM_PIXEL(spectrum, vec2(x, 0.5)).r;
}

vec2 musicEnvelope() {
    // Average nearby low bins and pick out transients in the upper mids.
    float bass = (spectrumAt(0.003) + spectrumAt(0.005) + spectrumAt(0.009)) / 3.0;
    float presence = max(spectrumAt(0.057), max(spectrumAt(0.12), spectrumAt(0.19)));
    vec2 target = clamp(vec2(bass * 3.8, presence * 7.0), 0.0, 1.0);
    vec2 previous = IMG_NORM_PIXEL(envelope, vec2(0.5)).rg;
    if (FRAMEINDEX == 0) return target;
    vec2 rate = mix(vec2(4.5), vec2(25.0), step(previous, target));
    return mix(previous, target, 1.0 - exp(-rate * abs(TIMEDELTA)));
}

float softSpot(vec2 uv, vec2 center, vec2 radius) {
    vec2 offset = (uv - center) / radius;
    return 1.0 - smoothstep(0.45, 1.0, dot(offset, offset));
}

void main() {
    if (PASSINDEX == 0) {
        gl_FragColor = vec4(musicEnvelope(), 0.0, 1.0);
        return;
    }

    float t = max(TIME, 0.0);
    float progress = introSeconds > 0.0 ? clamp(t / max(introSeconds, 0.001), 0.0, 1.0) : 1.0;
    vec2 music = clamp(IMG_NORM_PIXEL(envelope, vec2(0.5)).rg * musicGain, 0.0, 1.0);

    // Fit the full artwork when the output is not 16:9.
    float ratio = (RENDERSIZE.x / RENDERSIZE.y) / aspect.x;
    vec2 frame = (isf_FragNormCoord - 0.5) * vec2(max(ratio, 1.0), max(1.0 / ratio, 1.0)) + 0.5;
    if (min(frame.x, frame.y) < 0.0 || max(frame.x, frame.y) > 1.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }
    float push = motion * (0.012 * (1.0 - smoothstep(0.0, 1.0, progress))
                         + 0.006 * (1.0 - cos(t * 0.39)));
    vec2 uv = (frame - 0.5) / (1.0 + push) + 0.5;
    vec2 sampleUV = uv;

    // Bend just the painted plume and the narrow band of hot desert air.
    float smoke = smoothstep(0.43, 0.57, uv.y) * smoothstep(0.92, 0.98, uv.x);
    sampleUV.x += motion * smoke * (0.005 * sin(uv.y * 25.0 - t * 1.8)
                                  + 0.003 * sin(uv.y * 45.0 - t * 1.1));
    sampleUV.y += motion * smoke * 0.004 * sin(uv.y * 17.0 - t * 1.4);
    float haze = softSpot(uv, vec2(0.264, 0.214), vec2(0.25, 0.049));
    sampleUV.y += motion * haze * 0.0017 * sin(uv.x * 86.0 + t * 2.2);
    vec3 paint = IMG_NORM_PIXEL(poster, clamp(sampleUV, 0.0, 1.0)).rgb;

    float distanceToTower = length((uv - tower) * aspect);
    float idle = 0.5 + 0.5 * cos(t * 2.25);
    float signal = clamp(0.38 * motion + 0.62 * music.x, 0.0, 1.3);
    float pulse = fract(distanceToTower * 5.2 - t * 0.63);
    float crest = 1.0 - smoothstep(0.0, 0.14, abs(pulse - 0.5));
    // The wave catches the dark plum sky and passes behind the gold lettering.
    float sky = smoothstep(0.60, 0.81, uv.y) * (1.0 - smoothstep(0.38, 0.67, paint.r));
    float arcs = crest * sky * (1.0 - smoothstep(0.03, 0.42, distanceToTower));
    paint += vec3(0.80, 0.11, 0.045) * arcs * signal;

    float eyes = softSpot(uv, vec2(0.761, 0.551), vec2(0.051, 0.056))
               + softSpot(uv, vec2(0.901, 0.605), vec2(0.031, 0.045));
    float reflections = eyes * smoothstep(0.06, 0.32, paint.r - paint.b);
    paint += vec3(0.34, 0.18, 0.045) * reflections * (0.25 * motion * idle + music.y);
    paint += vec3(0.65, 0.22, 0.045) * softSpot(uv, ember, vec2(0.014, 0.018))
           * (0.35 * motion * idle + music.y);

    // The carrier starts as a pilot light, then opens one broad wavefront.
    float front = mix(-0.16, 1.72, smoothstep(0.0, 1.0, progress));
    float revealed = smoothstep(-0.12, 0.12, front - distanceToTower);
    float edge = 1.0 - smoothstep(0.0, 0.075, abs(distanceToTower - front));
    vec3 color = paint * revealed + edge * vec3(0.13, 0.052, 0.022);
    float beacon = exp(-distanceToTower * 59.0);
    color += vec3(1.0, 0.29, 0.045) * beacon * (0.40 + 0.40 * motion * idle + 1.55 * music.x);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
