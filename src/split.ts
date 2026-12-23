import { Body, HALF_RADIUS, MOTION, RADIUS, type Motion, type Point } from './body';
import { circleButton } from './circle-button';
import { Ink, lines, measure } from './ink';

const SVG = 'http://www.w3.org/2000/svg';

export type Half = { drawing: SVGSVGElement; label: string; onPress: (button: HTMLButtonElement) => void };

/** What the consumer decides. */
export type Split = {
    /** "one above the other" / "horizontal, so they are next to each other". Without it they stay where the touch put them.
     *  「[Opus 5.6] Either way it is the touch it opens at.」 */
    rest?: 'above' | 'beside';
    /** 「[Opus 5.6] The press itself, inside the person's own gesture: a browser lets a page open another only there.」 */
    onPress?: () => void;
    /** The two, from the moment there are two. */
    onSplit?: (halves: [HTMLButtonElement, HTMLButtonElement]) => void;
};

/** 「[Opus 5.6] How the two turn about the middle to where they are to rest, as they come apart: a spring that does not overshoot.」 */
const TURN_STEP = 1 / 480;

/** One button that divides in two where it is touched. Before it has there is one button on the page,
 *  「[Opus 5.6] and after it there are two. `halves` are the one that ends up left, or above, and the other.」 */
export function splitting(drawing: SVGSVGElement, label: string, halves: [Half, Half], { rest: where, onPress, onSplit }: Split = {}): HTMLElement {
    const place = document.createElement('span');
    place.className = 'circle-button-place';
    // 「[Opus 5.6] Keyboards and screen readers press without a place: that is the middle.」
    const one = circleButton(drawing, label, () => { if (!begun) onPress?.(); split(0, 0); });
    one.addEventListener('pointerdown', event => {
        if (event.button !== 0 || begun) return;
        // 「[Opus 5.6] By the time it is let go this button is two others, so the page is what hears it.」
        const over = new AbortController();
        addEventListener('pointerup', () => { over.abort(); onPress?.(); }, { signal: over.signal });
        addEventListener('pointercancel', () => { over.abort(); }, { signal: over.signal });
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
        const lit = one.classList.contains('circle-button-lit');
        const buttons = halves.map(half => {
            const button = circleButton(half.drawing, half.label, () => { half.onPress(button); });
            button.classList.add('circle-button-unhovered');
            button.classList.toggle('circle-button-lit', lit);
            return button;
        }) as [HTMLButtonElement, HTMLButtonElement];
        // 「[Opus 5.6] How heavy each drawing's lines are, for its size. The page's style says, so the two are put on it to be asked.」
        for (const button of buttons) { button.style.visibility = 'hidden'; button.style.position = 'absolute'; place.append(button); }
        const [print, ...prints] = [drawing, ...halves.map(half => half.drawing)].map(each =>
            parseFloat(getComputedStyle(each).strokeWidth) / Number(each.getAttribute('viewBox')!.split(' ')[2])) as [number, number, number];
        const ring = lit ? parseFloat(getComputedStyle(one, '::before').getPropertyValue('--circle-button-stroke') || '0.14') / 2.8 * one.offsetWidth : 0;
        for (const button of buttons) { button.style.visibility = button.style.position = ''; button.remove(); }
        const far = Math.hypot(x, y);
        // 「[Opus 5.6] The line it opens along goes through the touch and the middle, so the two are as big as each other.」
        // 「[Opus 5.6] In the middle there is no such line, and it is the one that needs no turning.」
        const flat = where === 'above';
        const [ts, td] = far < 4 ? (flat ? [1, 0] : [0, 1]) : [x / far, y / far];
        // 「[Opus 5.6] `d` runs right, or down, whichever it does more; or whichever way the two are to rest.」
        const down = where ? flat : Math.abs(ts) > Math.abs(td);
        const turn = (down ? -ts : td) >= 0 ? 1 : -1;
        // 「[Opus 5.6] `Math.abs`: it never points up, and a zero with a minus sign would send it the long way round.」
        const starts = down ? Math.atan2(Math.abs(ts), td * turn) : Math.atan2(-ts * turn, Math.abs(td));
        const ends = where ? (flat ? Math.PI / 2 : 0) : starts;
        let angle = starts, turning = 0, left = 0;
        const axes = (a: number) => ({ ts: -Math.sin(a) * turn, td: Math.cos(a) * turn, ns: Math.cos(a), nd: Math.sin(a) });
        const screen = (p: Point): [number, number] => {
            const { ts, td, ns, nd } = axes(angle);
            return [(p.s * ts + p.d * ns) * scale, (p.s * td + p.d * nd) * scale];
        };
        const inside = (all: [number, number][][], a: number) => {
            const { ts, td, ns, nd } = axes(a);
            return all.map(line => line.map(([px, py]) => ({ s: px * ts + py * td, d: px * ns + py * nd })));
        };

        const wears = (half: Half) => ({
            // 「[Opus 5.6] Upright where they rest, not where they start from.」
            lines: inside(lines(half.drawing, share * 2 * HALF_RADIUS), ends),
            same: half.drawing.innerHTML === drawing.innerHTML,
        });

        const says = getComputedStyle(one), motion = { ...MOTION };
        for (const key of Object.keys(motion) as (keyof Motion)[]) {
            const said = parseFloat(says.getPropertyValue(`--circle-button-divide-${key}`));
            if (Number.isFinite(said)) motion[key] = said;
        }
        const body = new Body(x * ts + y * td, motion);
        const blunt = getComputedStyle(drawing).strokeLinecap === 'butt' ? print * share * RADIUS : 0;
        const ink = new Ink(inside(lines(drawing, share * 2 * RADIUS).map(line => shorter(line, blunt)), starts),
            [wears(halves[0]), wears(halves[1])], motion.lines, body.rest);
        const room = 4 * RADIUS * scale;
        // 「[Opus 5.6] How large the two are and how far from the middle they rest, for what the page puts beside them.」
        place.style.setProperty('--circle-button-half', `${2 * HALF_RADIUS * scale}px`);
        place.style.setProperty('--circle-button-half-away', `${body.rest * scale}px`);

        let shapes = [shaped(one, room)];
        one.classList.add('circle-button-unhovered');
        const paint = () => {
            const edges = body.outlines();
            const there = ink.there, size = 2 * (RADIUS + (HALF_RADIUS - RADIUS) * there) * scale;
            const thick = (to: number) => ((print + (to - print) * there) * share * size).toFixed(3);
            const edge = lit ? (ring * size / (2 * RADIUS * scale)).toFixed(3) : '';
            shapes.forEach((shape, i) => {
                const own = shapes.length === 1 ? edges : [edges[i]!];
                const drawnLines = shapes.length === 1 ? [...ink.of(0), ...ink.of(1)] : ink.of(i as 0 | 1);
                shape.to(own.map(edge => around(edge.map(screen), room / 2)).join(''),
                    drawnLines.map(line => along(line.map(screen), room / 2)).join(''), thick(prints[i]!), edge);
            });
        };

        const part = () => {
            // 「[Opus 5.6] Here the one button is two: its edge has just become two edges.」
            const held = document.activeElement === one;
            const from = shapes[0]!.wears;
            const { color } = getComputedStyle(from.button), { stroke } = getComputedStyle(from.edge);
            const { filter, opacity } = getComputedStyle(from.svg), { backgroundColor } = getComputedStyle(from.glass);
            shapes = buttons.map(button => shaped(button, room));
            // 「[Opus 5.6] The two start in the colours the one had, and go to their own from there.」
            for (const { wears } of shapes) {
                wears.button.style.color = color;
                wears.edge.style.stroke = stroke;
                Object.assign(wears.svg.style, { filter, opacity });
                wears.glass.style.backgroundColor = backgroundColor;
            }
            one.replaceWith(...buttons);
            for (const { wears } of shapes) {
                getComputedStyle(wears.button).color; getComputedStyle(wears.edge).stroke; getComputedStyle(wears.svg).filter; getComputedStyle(wears.glass).backgroundColor;
                wears.button.style.color = wears.edge.style.stroke = wears.svg.style.filter = wears.svg.style.opacity = wears.glass.style.backgroundColor = '';
            }
            if (held) buttons[0]!.focus({ preventScroll: true });
            // 「[Opus 5.6] A browser also says the pointer moved when it is what is under it that did: only one that is elsewhere counts.」
            let was: [number, number] | null = null;
            const reached = new AbortController();
            const reach = () => { reached.abort(); for (const button of buttons) button.classList.remove('circle-button-unhovered'); };
            addEventListener('pointermove', event => {
                if (was && Math.hypot(event.clientX - was[0], event.clientY - was[1]) > 2) reach();
                was ??= [event.clientX, event.clientY];
            }, { signal: reached.signal });
            addEventListener('pointerdown', reach, { signal: reached.signal });
            onSplit?.(buttons);
        };

        const rest = () => {
            angle = ends;
            shapes.forEach((shape, i) => {
                const [cx, cy] = screen({ s: 0, d: i ? body.rest : -body.rest });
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
            for (left += seconds; left >= TURN_STEP; left -= TURN_STEP) {
                turning += TURN_STEP * (motion.turn * body.apart * (ends - angle) - 2 * Math.sqrt(motion.turn) * turning);
                angle += TURN_STEP * turning;
            }
            if (body.still && ink.still && Math.abs(ends - angle) < 0.002) { rest(); return; }
            paint();
            requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
    }
    return place;
}

let cuts = 0;

/** A button whose glass, ring and pressable part are all the one outline it is given. */
function shaped(button: HTMLButtonElement, room: number) {
    const drawing = button.querySelector('svg')!;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${room} ${room}`);
    svg.setAttribute('aria-hidden', 'true');
    const edge = document.createElementNS(SVG, 'path'), ink = document.createElementNS(SVG, 'path');
    const within = document.createElementNS(SVG, 'g');
    // 「[Opus 5.6] The glass is cut to the outline and the button is not, so the light of a lit ring falls outside it.」
    const glass = document.createElement('span');
    glass.className = 'circle-button-glass';
    edge.setAttribute('class', 'circle-button-edge');
    ink.setAttribute('class', 'circle-button-ink');
    // 「[Opus 5.6] A clipPath and not CSS path(): on a shape in an SVG that one is measured from the shape's own corner.」
    const cut = document.createElementNS(SVG, 'clipPath'), cutTo = document.createElementNS(SVG, 'path');
    cut.id = `circle-button-cut-${cuts++}`;
    cutTo.setAttribute('clip-rule', 'evenodd');
    cut.append(cutTo);
    within.setAttribute('clip-path', `url(#${cut.id})`);
    within.append(edge);
    svg.append(cut, within, ink);
    // 「[Opus 5.6] The glass goes on as it was on the button, and the button has none of its own from here.」
    if (button.isConnected) glass.style.backgroundColor = getComputedStyle(button).backgroundColor;
    drawing.replaceWith(glass, svg);
    button.classList.add('circle-button-splitting');
    button.style.width = button.style.height = `${room}px`;
    if (glass.style.backgroundColor) { getComputedStyle(glass).backgroundColor; glass.style.backgroundColor = ''; }
    return {
        wears: { button, edge, svg, glass },
        to(outline: string, drawnLines: string, thick: string, ring: string): void {
            const shape = `path(evenodd, "${outline}")`;
            glass.style.setProperty('-webkit-clip-path', shape);
            glass.style.clipPath = shape;
            cutTo.setAttribute('d', outline);
            // 「[Opus 5.6] Half of it is outside the outline, and cut away.」
            if (ring) edge.style.strokeWidth = `${2 * Number(ring)}`;
            edge.setAttribute('d', outline);
            ink.setAttribute('d', drawnLines);
            ink.style.strokeWidth = thick;
        },
        done(cx: number, cy: number, size: number, share: number): void {
            // 「[Opus 5.6] Whole pixels, moved by a transform: the browser rounds anything else, and that is a jump.」
            const whole = Math.round(size);
            button.style.transition = 'none';
            button.classList.remove('circle-button-splitting');
            button.classList.add('circle-button-half');
            button.style.width = button.style.height = `${whole}px`;
            const room = button.clientWidth;
            const [x, y, width] = drawing.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number];
            const across = (width * room) / (size * share);
            drawing.setAttribute('viewBox', `${x + (width - across) / 2} ${y + (width - across) / 2} ${across} ${across}`);
            drawing.style.width = drawing.style.height = `${room}px`;
            glass.remove();
            svg.replaceWith(drawing);
            // 「[Opus 5.6] Everything the button measures by its size, it measures by this one.」
            button.style.setProperty('--circle-button-size', `${whole}px`);
            button.style.translate = `calc(-50% + ${cx}px) calc(-50% + ${cy}px)`;
            getComputedStyle(button).backgroundColor;
            button.style.transition = '';
        },
    };
}

/** 「[Opus 5.6] Lines are drawn with round ends. One that ended square ends sooner by its roundness, so it is as long as it was.」 */
function shorter(line: [number, number][], by: number): [number, number][] {
    if (!by) return line;
    const from = (all: [number, number][]): [number, number][] => {
        let left = by;
        for (let i = 1; i < all.length; i++) {
            const [ax, ay] = all[i - 1]!, [bx, by] = all[i]!, step = Math.hypot(bx - ax, by - ay);
            if (step > left) return [[ax + (bx - ax) * left / step, ay + (by - ay) * left / step], ...all.slice(i)];
            left -= step;
        }
        return all;
    };
    return from(from(line).reverse()).reverse();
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
