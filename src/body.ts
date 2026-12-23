/** The body of the button: a skin around an area. It is one body while anything holds the two sides
 *  「[Opus 5.6] together, and two when nothing does. Lengths are in button radii of 48; `s` runs along the line it」
 *  「[Opus 5.6] splits on, `d` across it.」 */
export type Point = { s: number; d: number };
type Node = Point & { vs: number; vd: number; fs: number; fd: number };

export const RADIUS = 48;
export const HALF_RADIUS = RADIUS / Math.SQRT2;
const GAP = 8;
/** How far from the middle each of the two comes to rest. */
export const REST = HALF_RADIUS + GAP / 2;

const LINE = 33;
const ARC = 49;
const SPACING = (2 * RADIUS) / (LINE - 1);
const STEP = 1 / 960;

const TENSION = 62000;
const PRESSURE = 22;
const FINGER = 9000;
const TEAR_SPEED = 750;
const OPENING = 7;
const PULL = 230;
const PULL_DRAG = 21;
const DRAG = 16;
const VISCOSITY = 30;

const FULL_AREA = (Math.PI * RADIUS * RADIUS) / 2;

export class Body {
    /** The two sides. The first LINE nodes of each lie along the line, the rest around the outside. */
    readonly sides: [Node[], Node[]] = [side(-1), side(1)];
    /** The nodes of the line that no longer hold: from..to, none while from > to. */
    private from = 1;
    private to = 0;
    private time = 0;
    private left = 0;

    /** `at` is where on the line it was touched, 0 the middle. */
    constructor(readonly at: number) {}

    get parted(): boolean { return this.from === 0 && this.to === LINE - 1; }

    advance(seconds: number): void {
        this.left += seconds;
        while (this.left >= STEP) { this.step(); this.left -= STEP; }
    }

    private holds(i: number): boolean { return i < this.from || i > this.to; }

    private tear(): void {
        const reach = 2 + this.time * TEAR_SPEED;
        const node = (s: number) => Math.min(LINE - 1, Math.max(0, Math.round((s + RADIUS) / SPACING)));
        this.from = node(this.at - reach);
        this.to = node(this.at + reach);
    }

    private step(): void {
        this.time += STEP;
        if (!this.parted) this.tear();
        const parted = this.parted;
        const reach = 2 + this.time * TEAR_SPEED;
        const opening = OPENING * (1 - Math.exp(-this.time / 0.05));

        this.sides.forEach((nodes, which) => {
            const sign = which ? 1 : -1;
            const count = nodes.length;
            const pressure = TENSION / SPACING / (parted ? HALF_RADIUS : RADIUS) + PRESSURE * (FULL_AREA - area(nodes));
            for (const node of nodes) { node.fs = 0; node.fd = 0; }
            for (let i = 0; i < count; i++) {
                const j = (i + 1) % count;
                const a = nodes[i]!, b = nodes[j]!;
                const ds = b.s - a.s, dd = b.d - a.d, length = Math.hypot(ds, dd) || 1e-6;
                // 「[Opus 5.6] Outward is to the one hand on one side and to the other on the other.」
                const ps = (pressure * dd * -sign) / 2, pd = (pressure * -ds * -sign) / 2;
                a.fs -= ps; a.fd -= pd; b.fs -= ps; b.fd -= pd;
                const inside = i < LINE - 1 && this.holds(i) && this.holds(j);
                // 「[Opus 5.6] Skin pulls the same however long it is; the small rest keeps the nodes evenly spread.」
                const pull = (inside ? 0 : TENSION / SPACING) + 2500 * (length - SPACING);
                a.fs += (pull * ds) / length; a.fd += (pull * dd) / length;
                b.fs -= (pull * ds) / length; b.fd -= (pull * dd) / length;
            }
            if (!parted) {
                for (let i = this.from; i <= this.to; i++) {
                    const node = nodes[i]!;
                    const open = opening * Math.sqrt(Math.max(0, 1 - ((node.s - this.at) / reach) ** 2));
                    const short = open - node.d * sign;
                    if (short > 0) node.fd += sign * (FINGER * short - 60 * node.vd * sign);
                }
            }
            let vs = 0, vd = 0, s = 0, d = 0;
            for (const node of nodes) { vs += node.vs; vd += node.vd; s += node.s; d += node.d; }
            vs /= count; vd /= count;
            const middle = centre(nodes);
            const as = parted ? -PULL * middle.s - PULL_DRAG * vs : 0;
            const ad = parted ? PULL * (sign * REST - middle.d) - PULL_DRAG * vd : 0;
            const before = nodes.map(node => [node.vs, node.vd] as const);
            nodes.forEach((node, i) => {
                const p = before[(i + count - 1) % count]!, n = before[(i + 1) % count]!;
                const baseS = parted ? vs : 0, baseD = parted ? vd : 0;
                node.vs += STEP * (node.fs + as - DRAG * (node.vs - baseS) + VISCOSITY * ((p[0] + n[0]) / 2 - node.vs));
                node.vd += STEP * (node.fd + ad - DRAG * (node.vd - baseD) + VISCOSITY * ((p[1] + n[1]) / 2 - node.vd));
            });
        });

        const [first, second] = this.sides;
        for (let i = 0; i < LINE; i++) {
            if (!this.holds(i)) continue;
            const a = first[i]!, b = second[i]!;
            a.vs = b.vs = (a.vs + b.vs) / 2;
            a.vd = b.vd = (a.vd + b.vd) / 2;
        }
        this.sides.forEach((nodes, which) => {
            const sign = which ? 1 : -1;
            for (const node of nodes) {
                node.s += node.vs * STEP;
                node.d += node.vd * STEP;
                if (node.d * sign < 0) { node.d = 0; node.vd = 0; }
            }
        });
    }

    /** The edges there are now: one, one with a hole in it, or two. */
    outlines(): Point[][] {
        const [first, second] = this.sides;
        if (this.parted) return [first, second];
        const outside = (nodes: Node[]) => nodes.slice(LINE);
        // 「[Opus 5.6] Around the outside of the first from the far end to the near one, and back along the second.」
        const near = this.from === 0, far = this.to === LINE - 1;
        const torn = this.from <= this.to;
        const lip = (nodes: Node[], from: number, to: number) => nodes.slice(from, to + 1);
        const nearEnd = near && torn
            ? [...lip(first, 0, this.to + 1), ...lip(second, 0, this.to).reverse()] : [first[0]!];
        const farEnd = far && torn
            ? [...lip(second, this.from - 1, LINE - 1).reverse(), ...lip(first, this.from, LINE - 1)] : [first[LINE - 1]!];
        const edge = [...outside(first), ...nearEnd, ...outside(second).reverse(), ...farEnd];
        if (!torn || near || far) return [edge];
        return [edge, [...lip(first, this.from - 1, this.to + 1), ...lip(second, this.from, this.to).reverse()]];
    }

    /** How far the line has been moved at `s`, on one side. */
    moved(which: 0 | 1, s: number): Point {
        const at = Math.min(LINE - 1.001, Math.max(0, (s + RADIUS) / SPACING));
        const i = Math.floor(at), part = at - i;
        const a = this.sides[which][i]!, b = this.sides[which][i + 1]!;
        return {
            s: a.s + (b.s - a.s) * part - Math.max(-RADIUS, Math.min(RADIUS, s)),
            d: a.d + (b.d - a.d) * part,
        };
    }

    centre(which: 0 | 1): Point { return centre(this.sides[which]); }

    /** Two circles, where they stay. */
    get still(): boolean {
        return this.parted && this.sides.every((nodes, which) => {
            const middle = centre(nodes);
            return Math.hypot(middle.s, middle.d - (which ? REST : -REST)) < 0.12
                && nodes.every(node => Math.hypot(node.vs, node.vd) < 3
                    && Math.abs(Math.hypot(node.s - middle.s, node.d - middle.d) - HALF_RADIUS) < 0.2);
        });
    }
}

function side(sign: -1 | 1): Node[] {
    const nodes: Node[] = [];
    const put = (s: number, d: number) => { nodes.push({ s, d, vs: 0, vd: 0, fs: 0, fd: 0 }); };
    for (let i = 0; i < LINE; i++) put(-RADIUS + i * SPACING, 0);
    for (let i = 1; i <= ARC; i++) {
        const angle = (Math.PI * i) / (ARC + 1);
        put(RADIUS * Math.cos(angle), sign * RADIUS * Math.sin(angle));
    }
    return nodes;
}

export function area(points: Point[]): number {
    let twice = 0;
    points.forEach((a, i) => { const b = points[(i + 1) % points.length]!; twice += a.s * b.d - b.s * a.d; });
    return Math.abs(twice) / 2;
}

export function centre(points: Point[]): Point {
    let twice = 0, s = 0, d = 0;
    points.forEach((a, i) => {
        const b = points[(i + 1) % points.length]!, cross = a.s * b.d - b.s * a.d;
        twice += cross; s += (a.s + b.s) * cross; d += (a.d + b.d) * cross;
    });
    return { s: s / (3 * twice), d: d / (3 * twice) };
}
