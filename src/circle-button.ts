const SVG = 'http://www.w3.org/2000/svg';

function drawn(...shapes: [string, Record<string, string>][]): SVGSVGElement {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '44');
    svg.setAttribute('height', '44');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    for (const [name, attributes] of shapes) {
        const shape = document.createElementNS(SVG, name);
        for (const [key, value] of Object.entries(attributes)) shape.setAttribute(key, value);
        svg.append(shape);
    }
    return svg;
}

/** The fingerprint: whoever signed in at the QNTX door recognises it. */
export function fingerprint(): SVGSVGElement {
    return drawn(['path', { d: 'M13.14 21C10.81 19.54 9.25 16.95 9.25 14c0-1.52 1.23-2.75 2.75-2.75s2.75 1.23 2.75 2.75c0 1.52 1.23 2.75 2.75 2.75s2.75-1.23 2.75-2.75C20.25 9.44 16.55 5.75 12 5.75S3.76 9.44 3.76 14c0 1.02.11 2 .32 2.95M8.49 20.3C7.24 18.51 6.5 16.34 6.5 14c0-3.04 2.46-5.5 5.5-5.5s5.5 2.46 5.5 5.5M17.79 19.48c-.1.01-.2.01-.3.01-3.04 0-5.5-2.46-5.5-5.5M19.67 6.48C17.8 4.35 15.06 3 12 3S6.2 4.35 4.33 6.48' }]);
}

/*! scan-face, from Lucide (https://lucide.dev)

ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/
/** "so faceID we need a way to represent that as well" / "use Lucide's" */
export function face(): SVGSVGElement {
    return drawn(...[
        'M3 7V5a2 2 0 0 1 2-2h2', 'M17 3h2a2 2 0 0 1 2 2v2', 'M21 17v2a2 2 0 0 1-2 2h-2', 'M7 21H5a2 2 0 0 1-2-2v-2',
        'M8 14s1.5 2 4 2 4-2 4-2', 'M9 9h.01', 'M15 9h.01',
    ].map((d): [string, Record<string, string>] => ['path', { d }]));
}

/** The key: the way in where a passkey cannot reach, because a passkey is bound
 *  to the origin that minted it. Same place, same round, same one press. */
export function key(): SVGSVGElement {
    return drawn(
        ['circle', { cx: '8', cy: '8', r: '4.25' }],
        ['path', { d: 'M11 11 L20 20 M17.5 17.5 L15.5 19.5 M20 20 L18 22' }],
    );
}

/** The protective earth, IEC 60417 no. 5019: laye.ground.institute's. Its strokes are
 *  「[Opus 5.6] the laye scene's, in a circle 2.8 across, of which a drawing is given 44 of 96.」 */
export function earth(): SVGSVGElement {
    const svg = drawn(['path', { d: 'M0 -0.795 V-0.045 M-0.65 -0.05 H0.65 M-0.43 0.3 H0.43 M-0.21 0.65 H0.21' }]);
    const box = 2.8 * 44 / 96;
    svg.setAttribute('viewBox', `${-box / 2} ${-box / 2} ${box} ${box}`);
    svg.setAttribute('class', 'circle-button-earth');
    svg.setAttribute('stroke-linecap', 'butt');
    svg.style.overflow = 'visible';
    return svg;
}

/** From one drawing to another, `at` of the way from 0 to 1. The ring takes no part in it. */
export function between(button: Element, from: SVGSVGElement, to: SVGSVGElement, at: number): void {
    for (const [drawing, there] of [[from, 1 - at], [to, at]] as const) {
        drawing.style.strokeOpacity = there < 1 ? there.toFixed(3) : '';
        if (there <= 0) drawing.remove();
        else if (drawing.parentNode !== button) button.append(drawing);
    }
}

/** The connector: the plug that goes in. */
export function connector(): SVGSVGElement {
    return drawn(['path', { d: 'M9 3V8M15 3V8M6 8H18M6 8V11A6 6 0 0 0 18 11V8M12 17V21' }]);
}

/** The button, wearing a drawing. `label` is what it is called to who cannot see it. */
export function circleButton(drawing: SVGSVGElement, label: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'circle-button';
    button.setAttribute('aria-label', label);
    button.append(drawing);
    button.addEventListener('click', () => { onPress(); });
    return button;
}

const COLOURS = ['orange', 'green', 'red', 'purple', 'reddish-purple'] as const;
export type Colour = (typeof COLOURS)[number];

/** It is white until it is answered, and then it is the answer.
 *  "the button should communicate back that it is pending that user action to complete (orange)"
 *
 *  「[Opus 5.6] Its colour and what a screen reader calls it are both this one answer, so they cannot differ. The button」
 *  「[Opus 5.6] does not know what an answer means: whoever gives it says so in `says`. Without that it says its colour.」 */
export function verdict(button: Element, said: Colour | null, says?: string): void {
    for (const colour of COLOURS) button.classList.toggle(`circle-button-${colour}`, said === colour);
    const called = button.getAttribute('data-called') ?? button.getAttribute('aria-label') ?? '';
    if (said) button.setAttribute('data-called', called);
    else button.removeAttribute('data-called');
    button.setAttribute('aria-label', said ? [called, says?.trim() || said.replace('-', ' ')].filter(Boolean).join(', ') : called);
}
