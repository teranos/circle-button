import { Body, HALF_RADIUS, RADIUS, REST, type Point } from './body';
import { circleButton } from './circle-button';
import { Ink, lines, measure } from './ink';

const SVG = 'http://www.w3.org/2000/svg';

export type Half = { drawing: SVGSVGElement; label: string; onPress: () => void };

/** One button that splits in two where it is touched. Before the split there is one button on the page,
 *  「[Opus 5.6] and after it there are two. `halves` are the one that ends up left, or above, and the other.」 */
export function splitting(drawing: SVGSVGElement, label: string, halves: [Half, Half], onSplit?: () => void): HTMLElement {
    const place = document.createElement('span');
    place.className = 'circle-button-place';
    // 「[Opus 5.6] Keyboards and screen readers press without a place: that is the middle.」
    const one = circleButton(drawing, label, () => { split(0, 0); });
    one.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        const box = one.getBoundingClientRect(), scale = (2 * RADIUS) / box.width;
        split((event.clientX - box.left) * scale - RADIUS, (event.clientY - box.top) * scale - RADIUS);
    });
    place.append(one);
    setTimeout(() => { for (const each of [drawing, ...halves.map(half => half.drawing)]) measure(each); });

    let begun = false;
    function split(x: number, y: number): void {
        if (begun) return;
        begun = true;
        const scale = one.offsetWidth / (2 * RADIUS);
        // 「[Opus 5.6] How much of the button its drawing takes up. The two keep to it.」
        const share = drawing.getBoundingClientRect().width / one.getBoundingClientRect().width;
        const print = parseFloat(getComputedStyle(drawing).strokeWidth) / Number(drawing.getAttribute('viewBox')!.split(' ')[2]);
        const far = Math.hypot(x, y);
        // 「[Opus 5.6] The line it splits on goes through the touch and the middle, so the two are as big as each other.」
        const [ts, td] = far < 4 ? [0, 1] : [x / far, y / far];
        // 「[Opus 5.6] `d` runs right, or down, whichever it does more.」
        const turn = (Math.abs(td) >= Math.abs(ts) ? td : -ts) >= 0 ? 1 : -1;
        const [ns, nd] = [td * turn, -ts * turn];
        const at = far < 4 ? y : far;
        const screen = (p: Point): [number, number] => [(p.s * ts + p.d * ns) * scale, (p.s * td + p.d * nd) * scale];
        const inside = (all: [number, number][][]) => all.map(line => line.map(([px, py]) => ({ s: px * ts + py * td, d: px * ns + py * nd })));

        const wears = (half: Half) => ({
            lines: inside(lines(half.drawing, share * 2 * HALF_RADIUS)),
            same: half.drawing.innerHTML === drawing.innerHTML,
        });

        const body = new Body(at);
        const ink = new Ink(inside(lines(drawing, share * 2 * RADIUS)),
            [wears(halves[0]), wears(halves[1])]);
        const room = 4 * RADIUS * scale;

        let shapes = [shaped(one, room)];
        const paint = () => {
            const edges = body.outlines();
            const thick = (print * share * 2 * (RADIUS + (HALF_RADIUS - RADIUS) * ink.there) * scale).toFixed(3);
            shapes.forEach((shape, i) => {
                const own = shapes.length === 1 ? edges : [edges[i]!];
                const drawnLines = shapes.length === 1 ? [...ink.of(0), ...ink.of(1)] : ink.of(i as 0 | 1);
                shape.to(own.map(edge => around(edge.map(screen), room / 2)).join(''),
                    drawnLines.map(line => along(line.map(screen), room / 2)).join(''), thick);
            });
        };

        const part = () => {
            // 「[Opus 5.6] Here the one button is two: its edge has just become two edges.」
            const buttons = halves.map(half => circleButton(half.drawing, half.label, half.onPress));
            const held = document.activeElement === one;
            shapes = buttons.map(button => shaped(button, room));
            one.replaceWith(...buttons);
            if (held) buttons[0]!.focus({ preventScroll: true });
            onSplit?.();
        };

        const rest = () => {
            shapes.forEach((shape, i) => {
                const [cx, cy] = screen({ s: 0, d: i ? REST : -REST });
                shape.done(cx, cy, 2 * HALF_RADIUS * scale, share);
            });
        };

        if (matchMedia('(prefers-reduced-motion: reduce)').matches) { part(); rest(); return; }

        paint();
        let last = performance.now();
        const frame = (now: number) => {
            const seconds = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
            last = now;
            const was = body.parted;
            body.advance(seconds);
            ink.advance(seconds, body);
            if (body.parted && !was) part();
            if (body.still && ink.still) { rest(); return; }
            paint();
            requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
    }
    return place;
}

/** A button whose glass, ring and pressable part are all the one outline it is given. */
function shaped(button: HTMLButtonElement, room: number) {
    const drawing = button.querySelector('svg')!;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${room} ${room}`);
    svg.setAttribute('aria-hidden', 'true');
    const edge = document.createElementNS(SVG, 'path'), ink = document.createElementNS(SVG, 'path');
    edge.setAttribute('class', 'circle-button-edge');
    ink.setAttribute('class', 'circle-button-ink');
    svg.append(edge, ink);
    drawing.replaceWith(svg);
    button.classList.add('circle-button-splitting');
    button.style.width = button.style.height = `${room}px`;
    return {
        to(outline: string, drawnLines: string, thick: string): void {
            const shape = `path(evenodd, "${outline}")`;
            button.style.setProperty('-webkit-clip-path', shape);
            button.style.clipPath = shape;
            edge.setAttribute('d', outline);
            ink.setAttribute('d', drawnLines);
            ink.style.strokeWidth = thick;
        },
        done(cx: number, cy: number, size: number, share: number): void {
            // 「[Opus 5.6] Whole pixels, moved by a transform: the browser rounds anything else, and that is a jump.」
            const whole = Math.round(size);
            button.classList.remove('circle-button-splitting');
            button.classList.add('circle-button-half');
            button.style.width = button.style.height = `${whole}px`;
            const room = button.clientWidth;
            const [x, y, width] = drawing.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number];
            const across = (width * room) / (size * share);
            drawing.setAttribute('viewBox', `${x + (width - across) / 2} ${y + (width - across) / 2} ${across} ${across}`);
            drawing.style.width = drawing.style.height = `${room}px`;
            svg.replaceWith(drawing);
            button.style.removeProperty('-webkit-clip-path');
            button.style.removeProperty('clip-path');
            button.style.translate = `calc(-50% + ${cx}px) calc(-50% + ${cy}px)`;
        },
    };
}

const say = (n: number) => n.toFixed(2);

/** A closed line, round through the middles between its points. */
function around(points: [number, number][], by: number): string {
    const middle = (a: [number, number], b: [number, number]) => `${say((a[0] + b[0]) / 2 + by)} ${say((a[1] + b[1]) / 2 + by)}`;
    return `M${middle(points[points.length - 1]!, points[0]!)}${points.map((p, i) =>
        `Q${say(p[0] + by)} ${say(p[1] + by)} ${middle(p, points[(i + 1) % points.length]!)}`).join('')}Z`;
}

function along(points: [number, number][], by: number): string {
    return points.map((p, i) => `${i ? 'L' : 'M'}${say(p[0] + by)} ${say(p[1] + by)}`).join('');
}
