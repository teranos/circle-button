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

/** The button, wearing a drawing. `label` is what it is called to who cannot see it. */
export function circleButton(drawing: SVGSVGElement, label: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'circle-button';
    button.setAttribute('aria-label', label);
    button.append(drawing);
    button.addEventListener('click', () => { onPress(); });
    return button;
}

/** It is white until it is answered, and then it is the answer. */
export function verdict(button: Element, said: 'yes' | 'no' | null): void {
    button.classList.toggle('circle-button-yes', said === 'yes');
    button.classList.toggle('circle-button-no', said === 'no');
}
