/* How the globe looks: the night side of the Earth, its cities lit, in a thin bright shell of air. */
import { BackSide, Color, Mesh, MeshPhongMaterial, ShaderMaterial, SphereGeometry, Texture } from 'three';

const RADIUS = 100; // the globe's, in three-globe's units

// The maps stay sharp where they are seen aslant, toward the globe's edge and along a horizon.
Texture.DEFAULT_ANISOTROPY = 8;

/* The air's light, by how far a point is from the globe's edge: a thin bright line along the edge, a blue
   band and a wide faint glow outside it, and less of each inside, over the surface. The distance is in
   globe radii, so the air looks right at any size, from the whole globe to a horizon. It is brightest on
   the upper left and fades to the lower right (`face`: which way that part of the edge faces, as the
   camera sees it). */
const AIR = /* glsl */ `
  float lit(vec3 face) { return mix(.12, 1., smoothstep(-.75, .95, dot(face, normalize(vec3(-.45, .85, .2))))); }
  vec3 airOutside(float off, vec3 face) {
    return lit(face) * (
      vec3(.72, .9, 1.) * .5 * exp(-off / .0028) +
      vec3(.2, .5, 1.) * .46 * exp(-off / .019) +
      vec3(.06, .2, .78) * .34 * exp(-off / .08)
    );
  }
  vec3 airInside(float off, vec3 face) {
    return lit(face) * (
      vec3(.72, .9, 1.) * .5 * exp(-off / .0022) +
      vec3(.16, .44, 1.) * .44 * exp(-off / .011) +
      vec3(.05, .16, .5) * .3 * exp(-off / .05)
    );
  }
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
  }
  // (dark gradients show as bands without a little noise)
  float grain() { return (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; }
`;

/** The surface: NASA's night map with the relief of the land, the cities shining by themselves. */
export function nightSide() {
  const night = new MeshPhongMaterial({ specular: new Color('#1d3557'), shininess: 12, bumpScale: 5 });
  night.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${AIR}\nvoid main() {`)
      // At the very edge the relief is squeezed into a pixel or two, and its shading breaks up into dark
      // streaks along the horizon: there the surface goes back to smooth. (`front`: 1 where it faces the
      // camera, 0 at the edge)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        float front = clamp(dot(normalize(nonPerturbedNormal), normalize(vViewPosition)), 0., 1.);
        normal = normalize(mix(nonPerturbedNormal, normal, smoothstep(.05, .3, front)));`,
      )
      // nor does it shine there, which would turn a horizon grey
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        reflectedLight.directSpecular *= smoothstep(.3, .85, front);`,
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 eye = normalize((viewMatrix * vec4(cameraPosition, 0.)).xyz); // which way the camera is
        // Land and sea are blue on the map and the cities a neutral grey: that tells them apart.
        vec3 chart = pow(sampledDiffuseColor.rgb, vec3(1. / 2.2));
        float town = clamp((chart.r - .55 * chart.b - .02) / .24, 0., 1.);
        // On a horizon the map is magnified along the edge, and its cities are smudges: there they break up
        // into points of light. (Their grid, in degrees of longitude and latitude, is stretched along the
        // line of sight, as the ground is when seen from so low; slant is how that line runs across it.)
        vec3 here = normalize(nonPerturbedNormal);
        vec3 pole = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
        vec3 north = pole - here * dot(pole, here);
        vec3 ahead = here * dot(here, eye) - eye;
        float slant = clamp(dot(ahead, cross(pole, here)) / max(.02, dot(ahead, north)) / length(north), -2., 2.);
        vec2 ground = vMapUv * vec2(360., 180.) - vec2(0., 136.);
        vec2 streets = vec2(ground.x - slant * ground.y, ground.y) * vec2(14.4, 3.4);
        float low = (1. - smoothstep(.45, .95, fwidth(streets.x))) * (1. - smoothstep(.45, .65, front));
        if (low > 0.) town *= mix(1., 1.75 * smoothstep(.3, .75, .6 * noise(streets) + .4 * noise(streets * 2.1)), low);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(.95, .5, .16), vec3(1., .87, .6), min(1., town)), min(.94, town));
        vec3 haze = airInside(1. - sqrt(1. - front * front), normalize(nonPerturbedNormal));
        gl_FragColor.rgb += haze * (1. - gl_FragColor.rgb) + grain();`,
      );
  };
  return night;
}

/** The air outside the globe's edge: a larger sphere seen from within, each of its points lit by how close
    to the globe the line of sight through it passes. */
export function makeAir() {
  const material = new ShaderMaterial({
    side: BackSide,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWorld;
      ${AIR}
      void main() {
        vec3 sight = normalize(vWorld - cameraPosition);
        vec3 closest = cameraPosition - sight * dot(cameraPosition, sight);
        float off = max(0., length(closest) / ${RADIUS.toFixed(1)} - 1.);
        vec3 light = airOutside(off, normalize((viewMatrix * vec4(closest, 0.)).xyz));
        light = max(vec3(0.), light + grain() * step(.004, light.b));
        gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
      }`,
  });
  const air = new Mesh(new SphereGeometry(RADIUS * 1.4, 64, 32), material);
  air.renderOrder = -1; // (behind the orbit and the routes)
  return air;
}
