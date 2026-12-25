// "so i can tweak both the QNTX and Laye circle buttons."
// "well, the fixed one would be just like a profile in tweak terms"
// 「[Opus 5.6] Every number of the button, as teranos/tweak takes them, and what QNTX and laye each have them at.」

import { MOTION } from './body';

export type Look = Record<string, number | boolean>;

const row = (group: string, key: string, label: string, min: number, max: number, step: number) => ({ group, key, label, min, max, step });
const colour = (group: string, key: string, of: string, [from, to]: readonly [number, number] = [0, 360]) => [
    row(group, `${key}Hue`, `${of} hue`, from, to, 0.1), row(group, `${key}Much`, `${of} colour`, 0, 100, 0.1), row(group, `${key}Light`, `${of} light`, 0, 100, 0.1),
];

// "I should not be able to move it to purple. Orange should be an orange band."
// 「[Opus 5.6] Where each colour with a name begins and ends. Red lies across the end of the circle, so it runs on past 360.」
const BAND = { orange: [18, 42], purple: [250, 285], reddishPurple: [290, 325], green: [62, 165], red: [345, 375] } as const;

export const tweaks = [
    { group: 'the button', key: 'lit', label: 'ring', on: 'lit', off: 'plain' },
    row('the button', 'size', 'size', 44, 260, 1),
    row('the button', 'drawing', 'drawing, of 96', 20, 80, 0.5),
    row('the button', 'print', 'drawing stroke', 0.4, 4, 0.05),
    row('the button', 'stroke', 'earth and lit ring stroke', 0.02, 0.4, 0.005),
    row('the button', 'weight', 'plain ring stroke', 0, 12, 0.25),
    row('the button', 'blur', 'blur behind', 0, 30, 0.5),
    row('the button', 'fades', 'fades, seconds', 0.05, 3, 0.05),
    ...colour('rest', 'ink', 'drawing'),
    ...colour('rest', 'line', 'plain ring'),
    row('rest', 'glassLight', 'glass light', 0, 100, 0.1),
    row('rest', 'glass', 'glass', 0, 1, 0.01),
    row('rest', 'light', 'light', 0.1, 1, 0.01),
    ...colour('rest', 'halo', 'glow'),
    row('rest', 'glow', 'glow', 0, 1, 0.01),
    row('rest', 'spread', 'glow reaches', 0, 40, 0.5),
    ...colour('hover', 'hover', 'ring'),
    row('hover', 'glassHover', 'glass', 0, 1, 0.01),
    row('hover', 'glowHover', 'glow', 0, 1, 0.01),
    row('hover', 'spreadHover', 'glow reaches', 0, 40, 0.5),
    ...colour('click', 'click', 'drawing'),
    row('click', 'glowClick', 'glow', 0, 1, 0.01),
    row('click', 'spreadClick', 'glow reaches', 0, 40, 0.5),
    row('click', 'sink', 'sinks to', 0.8, 1, 0.005),
    row('commit', 'glassCommit', 'glass', 0, 1, 0.01),
    row('dividing', 'tear', 'tears, speed', 100, 2000, 10),
    row('dividing', 'opens', 'opens', 1, 20, 0.5),
    row('dividing', 'pull', 'pulls apart', 40, 600, 5),
    row('dividing', 'turn', 'turns into place', 20, 600, 5),
    row('dividing', 'gap', 'gap between the two', 0, 60, 1),
    row('dividing', 'lines', 'drawing becomes the two', 40, 800, 5),
    ...colour('orange', 'orange', 'button', BAND.orange),
    row('orange', 'glassOrange', 'glass', 0, 1, 0.01),
    ...colour('purple', 'purple', 'button', BAND.purple),
    row('purple', 'glassPurple', 'glass', 0, 1, 0.01),
    ...colour('reddish-purple', 'reddishPurple', 'button', BAND.reddishPurple),
    row('reddish-purple', 'glassReddishPurple', 'glass', 0, 1, 0.01),
    ...colour('green', 'green', 'drawing', BAND.green),
    row('green', 'glassGreen', 'glass', 0, 1, 0.01),
    ...colour('red', 'red', 'button', BAND.red),
    row('red', 'glassRed', 'glass', 0, 1, 0.01),
];

const QNTX: Look = {
    lit: false, size: 96, drawing: 44, print: 1.6, stroke: 0.14, weight: 1, blur: 7, fades: 0.6,
    inkHue: 206.7, inkMuch: 16.4, inkLight: 89.2, lineHue: 0, lineMuch: 0, lineLight: 40, glassLight: 100, glass: 0.05,
    light: 0.92, haloHue: 234.3, haloMuch: 100, haloLight: 79.4, glow: 0.77, spread: 5,
    hoverHue: 150.3, hoverMuch: 61.6, hoverLight: 29.6, glassHover: 0.34, glowHover: 0.8, spreadHover: 10,
    clickHue: 232.9, clickMuch: 100, clickLight: 83.3, glowClick: 1, spreadClick: 16, sink: 0.97,
    glassCommit: 0.58,
    ...MOTION,
    orangeHue: 28.5, orangeMuch: 72.6, orangeLight: 55.7, glassOrange: 0.24,
    // 「[Opus 5.6] Where the two purples start. They were locked for laye, not here.」
    purpleHue: 264, purpleMuch: 60, purpleLight: 66, glassPurple: 0.24,
    reddishPurpleHue: 306, reddishPurpleMuch: 48, reddishPurpleLight: 53, glassReddishPurple: 0.24,
    greenHue: 65.6, greenMuch: 39.2, greenLight: 57.5, glassGreen: 0.34,
    redHue: 364.4, redMuch: 53, redLight: 54.9, glassRed: 0.3,
};

export const profiles: Record<string, Look> = {
    // "I locked laye states."
    // "and lock in what i locked in."
    laye: {
        ...QNTX, lit: true, size: 113, drawing: 41.5, print: 1.75, stroke: 0.105, blur: 10, fades: 0.4,
        inkHue: 227.6, inkMuch: 100, inkLight: 94.3, glassLight: 4.1, glass: 0.34, haloHue: 226.2,
        hoverHue: 126.5, hoverMuch: 29.7, hoverLight: 45.9, glassHover: 0.1, glowHover: 0.32, spreadHover: 14.5,
        clickHue: 148.4, clickLight: 56.8, glowClick: 0.5, spreadClick: 11.5, sink: 0.94,
        glassCommit: 0.59,
        tear: 490, pull: 135, turn: 30, gap: 32, lines: 130,
        purpleHue: 258.7, purpleMuch: 79.5, purpleLight: 58.4, glassPurple: 0.28,
        reddishPurpleHue: 323, reddishPurpleMuch: 85.1, reddishPurpleLight: 46, glassReddishPurple: 0.39,
        greenHue: 116.8, greenMuch: 50, greenLight: 52.7, glassGreen: 0.24,
        redHue: 357.6, redMuch: 78.4, redLight: 39.2, glassRed: 0.38,
    },
    QNTX,
};

/** 「[Opus 5.6] As the three numbers CSS writes a colour in, so a glow and a glass can be made of it too.」 */
function rgb(hue: number, much: number, light: number): string {
    const s = much / 100, l = light / 100, a = s * Math.min(l, 1 - l);
    const at = (n: number) => { const k = (n + hue / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return `${at(0)} ${at(8)} ${at(4)}`;
}

/** 「[Opus 5.6] Puts a look on `root`: every circle button in it wears it. Whether its ring is lit is the button's own class.」 */
export function wear(root: HTMLElement, look: Look): void {
    const n = (key: string) => Number(look[key]), of = (key: string) => rgb(n(`${key}Hue`), n(`${key}Much`), n(`${key}Light`));
    const hover = of('hover'), orange = of('orange'), green = of('green'), red = of('red'), purple = of('purple'), reddishPurple = of('reddishPurple');
    const say: Record<string, string | number> = {
        size: `${n('size')}px`, drawing: n('drawing'), print: n('print'), stroke: n('stroke'), weight: `${n('weight')}px`, blur: `${n('blur')}px`,
        ink: `rgb(${of('ink')})`, line: `rgb(${of('line')})`, light: n('light'), halo: of('halo'), glow: n('glow'), spread: `${n('spread')}px`,
        glass: `rgb(${rgb(120, 4.8, n('glassLight'))} / ${n('glass')})`,
        hover: `rgb(${hover})`, 'halo-hover': hover, 'glow-hover': n('glowHover'), 'spread-hover': `${n('spreadHover')}px`, 'glass-hover': `rgb(10 11 10 / ${n('glassHover')})`,
        click: `rgb(${of('click')})`, 'glow-click': n('glowClick'), 'spread-click': `${n('spreadClick')}px`, sink: n('sink'),
        'glass-commit': `rgb(6 7 6 / ${n('glassCommit')})`,
        ...Object.fromEntries(Object.keys(MOTION).map(key => [`divide-${key}`, n(key)])),
        orange: `rgb(${orange})`, 'halo-orange': orange, 'glass-orange': `rgb(${orange} / ${n('glassOrange')})`,
        purple: `rgb(${purple})`, 'halo-purple': purple, 'glass-purple': `rgb(${purple} / ${n('glassPurple')})`,
        'reddish-purple': `rgb(${reddishPurple})`, 'halo-reddish-purple': reddishPurple, 'glass-reddish-purple': `rgb(${reddishPurple} / ${n('glassReddishPurple')})`,
        green: `rgb(${green})`, 'halo-green': green, 'glass-green': `rgb(${hover} / ${n('glassGreen')})`,
        red: `rgb(${red})`, 'halo-red': red, 'glass-red': `rgb(${red} / ${n('glassRed')})`,
    };
    for (const [name, value] of Object.entries(say)) root.style.setProperty(`--circle-button-${name}`, String(value));
}
