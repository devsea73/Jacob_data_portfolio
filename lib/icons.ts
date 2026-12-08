/* The logos for the stack in orbit and the plane's icon, taken from Iconify's open icon sets
   (logos and simple-icons: CC0; Phosphor: MIT). This runs on the server only, at build time, so just
   the dozen icons used reach the browser, not the sets. */
import 'server-only';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import { icons as logos, type IconifyJSON } from '@iconify-json/logos';
import { icons as phosphor } from '@iconify-json/ph';
import { icons as simpleIcons } from '@iconify-json/simple-icons';
import { orbit } from './content';

/** An icon ready to draw: the inside of an <svg> and its viewBox; color for one-colour icons. */
export type Glyph = { viewBox: string; body: string; color?: string };
export type Glyphs = { orbit: Record<string, Glyph>; plane: Glyph };

const SETS: Record<string, IconifyJSON> = { logos, 'simple-icons': simpleIcons, ph: phosphor };

function glyph(name: string, color?: string): Glyph {
  const [prefix, icon] = name.split(':');
  const data = SETS[prefix] && getIconData(SETS[prefix], icon);
  if (!data) throw new Error(`No icon called "${name}"`);
  const { attributes, body } = iconToSVG(data);
  // gradient ids made unique, as several logos share the page
  return { viewBox: attributes.viewBox, body: replaceIDs(body), ...(color ? { color } : {}) };
}

export function glyphs(): Glyphs {
  return {
    orbit: Object.fromEntries(orbit.map((tech) => [tech.name, glyph(tech.icon, tech.color)])),
    plane: glyph('ph:airplane-fill'), // nose up
  };
}
