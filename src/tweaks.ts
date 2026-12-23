// "so i can tweak both the QNTX and Laye circle buttons."
// "well, the fixed one would be just like a profile in tweak terms"
// 「[Opus 5.6] Every number of the button, as teranos/tweak takes them, and what QNTX and laye each have them at.」

export type Look = Record<string, number | boolean>;

const row = (group: string, key: string, label: string, min: number, max: number, step: number) => ({ group, key, label, min, max, step });
const colour = (group: string, key: string, of: string) => [
    row(group, `${key}Hue`, `${of} hue`, 0, 360, 0.1), row(group, `${key}Much`, `${of} colour`, 0, 100, 0.1), row(group, `${key}Light`, `${of} light`, 0, 100, 0.1),
];

export const tweaks = [
    { group: 'the button', key: 'lit', label: 'ring', on: 'lit', off: 'plain' },
    row('the button', 'size', 'size', 44, 260, 1),
    row('the button', 'drawing', 'drawing, of 96', 20, 80, 0.5),
    row('the button', 'print', 'drawing stroke', 0.4, 4, 0.05),
    row('the button', 'stroke', 'earth and lit ring stroke', 0.02, 0.4, 0.005),
    row('the button', 'weight', 'plain ring stroke', 0, 12, 0.25),
    row('the button', 'blur', 'blur behind', 0, 30, 0.5),
    row('the button', 'fades', 'fades, seconds', 0.05, 3, 0.05),
    ...colour('at rest', 'ink', 'drawing'),
    ...colour('at rest', 'line', 'plain ring'),
    row('at rest', 'glassLight', 'glass light', 0, 100, 0.1),
    row('at rest', 'glass', 'glass', 0, 1, 0.01),
    row('at rest', 'light', 'light', 0.1, 1, 0.01),
    ...colour('at rest', 'halo', 'glow'),
    row('at rest', 'glow', 'glow', 0, 1, 0.01),
    row('at rest', 'spread', 'glow reaches', 0, 40, 0.5),
    ...colour('reached for', 'reach', 'ring'),
    row('reached for', 'glassReach', 'glass', 0, 1, 0.01),
    row('reached for', 'glowReach', 'glow', 0, 1, 0.01),
    row('reached for', 'spreadReach', 'glow reaches', 0, 40, 0.5),
    ...colour('press', 'press', 'drawing'),
    row('press', 'glowPress', 'glow', 0, 1, 0.01),
    row('press', 'spreadPress', 'glow reaches', 0, 40, 0.5),
    row('press', 'sink', 'sinks to', 0.8, 1, 0.005),
    row('committed', 'glassCommitted', 'glass', 0, 1, 0.01),
    ...colour('yes', 'yes', 'drawing'),
    row('yes', 'glassYes', 'glass', 0, 1, 0.01),
    ...colour('no', 'no', 'button'),
    row('no', 'glassNo', 'glass', 0, 1, 0.01),
];

const QNTX: Look = {
    lit: false, size: 96, drawing: 44, print: 1.6, stroke: 0.14, weight: 1, blur: 7, fades: 0.6,
    inkHue: 206.7, inkMuch: 16.4, inkLight: 89.2, lineHue: 0, lineMuch: 0, lineLight: 40, glassLight: 100, glass: 0.05,
    light: 0.92, haloHue: 234.3, haloMuch: 100, haloLight: 79.4, glow: 0.77, spread: 5,
    reachHue: 150.3, reachMuch: 61.6, reachLight: 29.6, glassReach: 0.34, glowReach: 0.8, spreadReach: 10,
    pressHue: 232.9, pressMuch: 100, pressLight: 83.3, glowPress: 1, spreadPress: 16, sink: 0.97,
    glassCommitted: 0.58,
    yesHue: 65.6, yesMuch: 39.2, yesLight: 57.5, glassYes: 0.34,
    noHue: 4.4, noMuch: 53, noLight: 54.9, glassNo: 0.3,
};

export const profiles: Record<string, Look> = {
    // "I locked laye states."
    laye: {
        ...QNTX, lit: true, size: 113, drawing: 41.5, print: 1.75, stroke: 0.105, blur: 10, fades: 0.4,
        inkHue: 227.6, inkMuch: 100, inkLight: 94.3, glassLight: 4.1, glass: 0.34, haloHue: 226.2,
        reachHue: 126.5, reachMuch: 29.7, reachLight: 45.9, glassReach: 0.1, glowReach: 0.32, spreadReach: 14.5,
        pressHue: 148.4, pressLight: 56.8, glowPress: 0.5, spreadPress: 11.5, sink: 0.94,
        glassCommitted: 0.59,
        yesHue: 116.8, yesMuch: 50, yesLight: 52.7, glassYes: 0.24,
        noHue: 357.6, noMuch: 78.4, noLight: 39.2, glassNo: 0.38,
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
    const reach = of('reach'), yes = of('yes'), no = of('no');
    const say: Record<string, string | number> = {
        size: `${n('size')}px`, drawing: n('drawing'), print: n('print'), stroke: n('stroke'), weight: `${n('weight')}px`, blur: `${n('blur')}px`,
        ink: `rgb(${of('ink')})`, line: `rgb(${of('line')})`, light: n('light'), halo: of('halo'), glow: n('glow'), spread: `${n('spread')}px`,
        reach: `rgb(${reach})`, 'halo-reach': reach, 'glow-reach': n('glowReach'), 'spread-reach': `${n('spreadReach')}px`,
        press: `rgb(${of('press')})`, 'glow-press': n('glowPress'), 'spread-press': `${n('spreadPress')}px`, sink: n('sink'),
        yes: `rgb(${yes})`, 'halo-yes': yes, no: `rgb(${no})`, 'halo-no': no,
        glass: `rgb(${rgb(120, 4.8, n('glassLight'))} / ${n('glass')})`,
        'glass-reach': `rgb(10 11 10 / ${n('glassReach')})`, 'glass-committed': `rgb(6 7 6 / ${n('glassCommitted')})`,
        'glass-yes': `rgb(${reach} / ${n('glassYes')})`, 'glass-no': `rgb(${no} / ${n('glassNo')})`,
    };
    for (const [name, value] of Object.entries(say)) root.style.setProperty(`--circle-button-${name}`, String(value));
}
