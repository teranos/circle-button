/** The lines of a drawing, as lines that move. They are cut where the button divides, go with the side
 *  「[Opus 5.6] they are on, and become the lines of what that side wears.」 */
import { RADIUS, type Body, type Point } from './body';

type Dot = { from: Point; to: Point; s: number; d: number; vs: number; vd: number };

const DOTS = 28;
const STEP = 1 / 240;

const measured = new Map<string, [number, number][][]>();

/** A drawing's lines, one across and with the middle of the drawing at 0. Measuring them is slow, so it
 *  「[Opus 5.6] is done once, before the touch.」 */
export function measure(drawing: SVGSVGElement): [number, number][][] {
    const [x, y, width] = drawing.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number];
    const known = `${x} ${y} ${width} ${drawing.innerHTML}`;
    const before = measured.get(known);
    if (before) return before;
    const found: [number, number][][] = [];
    for (const shape of drawing.querySelectorAll<SVGGeometryElement>('path, circle')) {
        const parts = shape.tagName === 'path' ? shape.getAttribute('d')!.split(/(?=M)/).filter(part => part.trim()) : [null];
        for (const part of parts) {
            const one = shape.cloneNode() as SVGGeometryElement;
            if (part !== null) one.setAttribute('d', part);
            const length = one.getTotalLength(), count = Math.max(2, Math.ceil((length / width) * 32));
            found.push(Array.from({ length: count + 1 }, (_, i) => {
                const at = one.getPointAtLength((length * i) / count);
                return [(at.x - x) / width - 0.5, (at.y - y) / width - 0.5];
            }));
        }
    }
    measured.set(known, found);
    return found;
}

/** A drawing's lines, in button radii of 48. */
export function lines(drawing: SVGSVGElement, size: number): [number, number][][] {
    return measure(drawing).map(line => line.map(([x, y]) => [x * size, y * size]));
}

const long = (line: Point[]) => line.reduce((sum, p, i) => i ? sum + Math.hypot(p.s - line[i - 1]!.s, p.d - line[i - 1]!.d) : 0, 0);

function evenly(line: Point[], count: number): Point[] {
    const total = long(line), out: Point[] = [];
    let i = 1, before = 0;
    for (let k = 0; k < count; k++) {
        const want = (total * k) / (count - 1);
        let step = 0;
        while (i < line.length && before + (step = Math.hypot(line[i]!.s - line[i - 1]!.s, line[i]!.d - line[i - 1]!.d)) < want && i < line.length - 1) { before += step; i++; }
        const a = line[i - 1]!, b = line[i]!, part = step ? Math.min(1, (want - before) / step) : 0;
        out.push({ s: a.s + (b.s - a.s) * part, d: a.d + (b.d - a.d) * part });
    }
    return out;
}

/** Part of a line, and from where to where along it, 0 to 1. */
type Piece = { points: Point[]; of: number; from: number; to: number };

/** Where a line crosses 0 it is two lines, which meet there. */
function cut(line: Point[], of: number): [Piece[], Piece[]] {
    const sides: [Piece[], Piece[]] = [[], []];
    const total = long(line), on = (p: Point) => (p.d < 0 ? 0 : 1);
    let points: Point[] = [line[0]!], from = 0, along = 0;
    const end = (which: 0 | 1, to: number) => { if (to > from) sides[which].push({ points, of, from, to }); };
    for (let i = 1; i < line.length; i++) {
        const a = line[i - 1]!, b = line[i]!, step = Math.hypot(b.s - a.s, b.d - a.d) / total;
        if (on(a) !== on(b)) {
            const part = a.d / (a.d - b.d), at = { s: a.s + (b.s - a.s) * part, d: 0 };
            points.push(at);
            end(on(a), along + step * part);
            points = [at];
            from = along + step * part;
        }
        points.push(b);
        along += step;
    }
    end(on(line[line.length - 1]!), 1);
    return sides;
}

const between = (line: Point[], from: number, to: number) => {
    const even = evenly(line, 401);
    return evenly(even.slice(Math.round(from * 400), Math.max(Math.round(from * 400) + 2, Math.round(to * 400) + 1)), DOTS);
};

type Way = [from: Point[], to: Point[]];

/** The same drawing again: what is left of each line grows back along itself to the whole of it. */
function whole(pieces: Piece[], lines: Point[][]): Way[] {
    const all = pieces.flatMap(piece => piece.points);
    return lines.flatMap((line, of): Way[] => {
        const own = pieces.filter(piece => piece.of === of).sort((a, b) => a.from - b.from);
        if (own.length) {
            return own.map((piece, i) => [evenly(piece.points, DOTS), between(line,
                i ? (own[i - 1]!.to + piece.from) / 2 : 0,
                i < own.length - 1 ? (piece.to + own[i + 1]!.from) / 2 : 1)]);
        }
        // 「[Opus 5.6] Nothing of it is on this side: it grows out of the line nearest to where it goes.」
        const to = evenly(line, DOTS), middle = to[DOTS >> 1]!;
        const near = nearest(all, middle);
        return [[to.map(() => near), to]];
    });
}

function nearest(points: Point[], to: Point): Point {
    return points.reduce((best, p) => Math.hypot(p.s - to.s, p.d - to.d) < Math.hypot(best.s - to.s, best.d - to.d) ? p : best);
}

/** Another drawing: each line goes to the line of it that is least far, and none is left out. */
function other(pieces: Piece[], lines: Point[][], middle: Point): Way[] {
    const have = pieces.map(piece => evenly(piece.points, DOTS));
    while (have.length < lines.length) have.push(have[have.length % pieces.length]!);
    const want = lines.map(line => evenly(line, DOTS));
    const far = (a: Point[], b: Point[]) => a.reduce((sum, p, k) => sum + Math.hypot(p.s - middle.s - b[k]!.s, p.d - middle.d - b[k]!.d), 0);
    const ways = have.map(a => want.map(b => {
        const back = b.slice().reverse();
        return far(a, b) <= far(a, back) ? { to: b, far: far(a, b) } : { to: back, far: far(a, back) };
    }));
    const goes = new Map<number, number>();
    const pairs = ways.flatMap((row, i) => row.map((way, j) => ({ i, j, far: way.far }))).sort((a, b) => a.far - b.far);
    const taken = new Set<number>();
    for (const { i, j } of pairs) if (!goes.has(i) && !taken.has(j)) { goes.set(i, j); taken.add(j); }
    for (const { i, j } of pairs) if (!goes.has(i)) goes.set(i, j);
    // 「[Opus 5.6] Two that are better off with each other's line change over.」
    for (let again = true; again;) {
        again = false;
        for (let a = 0; a < have.length; a++) for (let b = a + 1; b < have.length; b++) {
            const i = goes.get(a)!, j = goes.get(b)!;
            if (ways[a]![j]!.far + ways[b]![i]!.far < ways[a]![i]!.far + ways[b]![j]!.far - 1e-6) { goes.set(a, j); goes.set(b, i); again = true; }
        }
    }
    return have.map((from, i) => [from, ways[i]![goes.get(i)!]!.to]);
}

export type Wears = { lines: Point[][]; same: boolean };

export class Ink {
    private readonly sides: [Dot[][], Dot[][]];
    private readonly drag: number;
    private left = 0;
    private middles: [Point, Point] | null = null;

    /** `spring` is how hard the lines are pulled to where they go, `rest` how far from the middle that is. */
    constructor(lines: Point[][], halves: [Wears, Wears], private readonly spring: number, private readonly rest: number) {
        this.drag = 27 * Math.sqrt(spring / 260);
        const pieces: [Piece[], Piece[]] = [[], []];
        lines.forEach((line, of) => { cut(line, of).forEach((found, which) => pieces[which as 0 | 1].push(...found)); });
        this.sides = halves.map((half, which) => {
            const middle = { s: 0, d: ((which ? 1 : -1) * 4 * RADIUS) / (3 * Math.PI) };
            const ways = half.same ? whole(pieces[which as 0 | 1], half.lines) : other(pieces[which as 0 | 1], half.lines, middle);
            return ways.map(([from, to]) => from.map((p, k) => ({ from: p, to: to[k]!, s: p.s, d: p.d, vs: 0, vd: 0 })));
        }) as [Dot[][], Dot[][]];
    }

    advance(seconds: number, body: Body): void {
        const middles: [Point, Point] = [body.centre(0), body.centre(1)];
        // 「[Opus 5.6] A side takes its lines with it.」
        middles.forEach((middle, which) => {
            const was = this.middles?.[which] ?? middle, s = middle.s - was.s, d = middle.d - was.d;
            for (const line of this.sides[which]!) for (const dot of line) { dot.s += s; dot.d += d; }
        });
        this.middles = middles;
        this.left += seconds;
        while (this.left >= STEP) { this.step(middles, body.apart); this.left -= STEP; }
        // 「[Opus 5.6] Nothing of it is left lying across the opening.」
        if (!body.parted) this.sides.forEach((all, which) => {
            for (const line of all) for (const dot of line) {
                const lip = body.lip(which as 0 | 1, dot.s);
                if (which ? dot.d < lip : dot.d > lip) { dot.d = lip; dot.vd = 0; }
            }
        });
    }

    /** 「[Opus 5.6] A line is drawn to its pole as it comes apart, and becomes what that side wears on the way there.」 */
    private step(middles: [Point, Point], apart: number): void {
        const drawn = this.spring * apart, drag = this.drag;
        for (let which = 0; which < 2; which++) {
            const middle = middles[which]!;
            for (const line of this.sides[which]!) for (const dot of line) {
                dot.vs += STEP * (drawn * (middle.s + dot.to.s - dot.s) - drag * dot.vs);
                dot.vd += STEP * (drawn * (middle.d + dot.to.d - dot.d) - drag * dot.vd);
                dot.s += dot.vs * STEP; dot.d += dot.vd * STEP;
            }
        }
    }

    of(which: 0 | 1): Point[][] { return this.sides[which]; }

    /** How far along the lines are, 0 to 1: they thin as the drawing does. */
    get there(): number {
        let now = 0, first = 0;
        this.sides.forEach((all, which) => {
            const rest = (which ? 1 : -1) * this.rest;
            for (const line of all) for (const dot of line) {
                now += Math.hypot(dot.s - dot.to.s, dot.d - rest - dot.to.d);
                first += Math.hypot(dot.from.s - dot.to.s, dot.from.d - rest - dot.to.d);
            }
        });
        return Math.min(1, Math.max(0, 1 - now / first));
    }

    get still(): boolean { return this.there > 0.995; }
}
