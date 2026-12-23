/** "It needs to separate on the touch point" / "think Meiosis"
 *  「[Opus 5.6] The body of the button: a skin around an area. It opens where it is touched, and the opening runs along a line」
 *  「[Opus 5.6] through it while the two sides are drawn to their poles. It is one body while anything holds them together,」
 *  「[Opus 5.6] and two when nothing does. Lengths are in button radii of 48; `s` runs along the line, `d` across it.」 */
export type Point = { s: number; d: number };
type Node = Point & { vs: number; vd: number; fs: number; fd: number };

export const RADIUS = 48;
export const HALF_RADIUS = RADIUS / Math.SQRT2;

/** "and perhaps more things"
 *  「[Opus 5.6] The numbers of how it divides, which the page's style may set: how fast it tears, how wide it opens, how hard」
 *  「[Opus 5.6] the two are drawn to their poles and turned into place, how far apart they rest, and how hard the lines are pulled.」 */
export type Motion = { tear: number; opens: number; pull: number; turn: number; gap: number; lines: number };
export const MOTION: Motion = { tear: 750, opens: 7, pull: 230, turn: 150, gap: 8, lines: 260 };

const LINE = 33;
const ARC = 49;
const SPACING = (2 * RADIUS) / (LINE - 1);
const STEP = 1 / 480;

const TENSION = 62000;
const PRESSURE = 22;
const FINGER = 9000;
const DRAG = 16;
const VISCOSITY = 30;

/** Where the middle of half a circle is. */
const HALF_MIDDLE = (4 * RADIUS) / (3 * Math.PI);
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
    constructor(readonly at: number, private readonly motion: Motion = MOTION) {
        this.rest = HALF_RADIUS + motion.gap / 2;
        this.drag = 21 * Math.sqrt(motion.pull / 230);
    }

    /** How far from the middle each of the two comes to rest. */
    readonly rest: number;
    private readonly drag: number;

    get parted(): boolean { return this.from === 0 && this.to === LINE - 1; }

    /** How far it has come apart, 0 to 1. */
    get apart(): number { return smooth((this.to - this.from) / (LINE - 1)); }

    advance(seconds: number): void {
        this.left += seconds;
        while (this.left >= STEP) { this.step(); this.left -= STEP; }
    }

    private holds(i: number): boolean { return i < this.from || i > this.to; }

    private step(): void {
        this.time += STEP;
        const [one, other] = this.sides, reach = 2 + this.time * this.motion.tear;
        if (!this.parted) {
            const node = (s: number) => Math.min(LINE - 1, Math.max(0, Math.round((s + RADIUS) / SPACING)));
            this.from = node(this.at - reach);
            this.to = node(this.at + reach);
        }
        const parted = this.parted, apart = this.apart;
        const opening = this.motion.opens * (1 - Math.exp(-this.time / 0.05));

        // 「[Opus 5.6] Plain loops that make nothing: this runs hundreds of times a second, on a phone too.」
        for (let which = 0; which < 2; which++) {
            const nodes = this.sides[which]!, count = nodes.length, sign = which ? 1 : -1;
            let twice = 0, ms = 0, md = 0, vs = 0, vd = 0;
            for (let i = 0; i < count; i++) {
                const a = nodes[i]!, b = nodes[i + 1 < count ? i + 1 : 0]!, cross = a.s * b.d - b.s * a.d;
                twice += cross; ms += (a.s + b.s) * cross; md += (a.d + b.d) * cross;
                vs += a.vs; vd += a.vd;
                a.fs = 0; a.fd = 0;
            }
            ms /= 3 * twice; md /= 3 * twice; vs /= count; vd /= count;
            const pressure = TENSION / SPACING / (RADIUS + (HALF_RADIUS - RADIUS) * apart) + PRESSURE * (FULL_AREA - Math.abs(twice) / 2);
            for (let i = 0; i < count; i++) {
                const a = nodes[i]!, b = nodes[i + 1 < count ? i + 1 : 0]!;
                const ds = b.s - a.s, dd = b.d - a.d, length = Math.sqrt(ds * ds + dd * dd) || 1e-6;
                // 「[Opus 5.6] Outward is to the one hand on one side and to the other on the other.」
                const ps = (pressure * dd * -sign) / 2, pd = (pressure * -ds * -sign) / 2;
                // 「[Opus 5.6] Skin pulls the same however long it is; the small rest keeps the nodes evenly spread.」
                const inside = i < LINE - 1 && this.holds(i) && this.holds(i + 1);
                const pull = ((inside ? 0 : TENSION / SPACING) + 2500 * (length - SPACING)) / length;
                a.fs += pull * ds - ps; a.fd += pull * dd - pd;
                b.fs -= pull * ds + ps; b.fd -= pull * dd + pd;
            }
            if (!parted) {
                for (let i = this.from; i <= this.to; i++) {
                    const node = nodes[i]!;
                    const open = opening * Math.sqrt(Math.max(0, 1 - ((node.s - this.at) / reach) ** 2));
                    const short = open - node.d * sign;
                    if (short > 0) node.fd += sign * (FINGER * short - 60 * node.vd * sign);
                }
            }
            // 「[Opus 5.6] The poles go out as it comes apart, and where they stop is where the two rest.」
            const pole = sign * (HALF_MIDDLE + (this.rest - HALF_MIDDLE) * apart);
            const as = parted ? -this.motion.pull * ms - this.drag * vs : 0, ad = this.motion.pull * (pole - md) - this.drag * vd;
            const baseS = parted ? vs : 0;
            const firstS = nodes[0]!.vs, firstD = nodes[0]!.vd;
            let beforeS = nodes[count - 1]!.vs, beforeD = nodes[count - 1]!.vd;
            for (let i = 0; i < count; i++) {
                const node = nodes[i]!, ownS = node.vs, ownD = node.vd;
                const nextS = i + 1 < count ? nodes[i + 1]!.vs : firstS, nextD = i + 1 < count ? nodes[i + 1]!.vd : firstD;
                node.vs += STEP * (node.fs + as - DRAG * (ownS - baseS) + VISCOSITY * ((beforeS + nextS) / 2 - ownS));
                node.vd += STEP * (node.fd + ad - DRAG * (ownD - vd) + VISCOSITY * ((beforeD + nextD) / 2 - ownD));
                beforeS = ownS; beforeD = ownD;
            }
        }

        for (let i = 0; i < LINE; i++) {
            if (!this.holds(i)) continue;
            const a = one[i]!, b = other[i]!;
            a.vs = b.vs = (a.vs + b.vs) / 2;
            a.vd = b.vd = (a.vd + b.vd) / 2;
        }
        for (let which = 0; which < 2; which++) {
            const sign = which ? 1 : -1;
            for (const node of this.sides[which]!) {
                node.s += node.vs * STEP;
                node.d += node.vd * STEP;
                if (node.d * sign < 0) { node.d = 0; node.vd = 0; }
            }
        }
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

    /** Where the edge of the opening is at `s`, on one side. */
    lip(which: 0 | 1, s: number): number {
        const at = Math.min(LINE - 1.001, Math.max(0, (s + RADIUS) / SPACING)), i = Math.floor(at);
        const a = this.sides[which][i]!, b = this.sides[which][i + 1]!;
        return a.d + (b.d - a.d) * (at - i);
    }

    centre(which: 0 | 1): Point { return centre(this.sides[which]); }

    /** Two circles, where they stay. */
    get still(): boolean {
        return this.parted && this.sides.every((nodes, which) => {
            const middle = centre(nodes);
            return Math.hypot(middle.s, middle.d - (which ? this.rest : -this.rest)) < 0.12
                && nodes.every(node => Math.hypot(node.vs, node.vd) < 3
                    && Math.abs(Math.hypot(node.s - middle.s, node.d - middle.d) - HALF_RADIUS) < 0.2);
        });
    }
}

const smooth = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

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
