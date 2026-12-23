import { expect, test } from 'bun:test';
import { area, Body, HALF_RADIUS, MOTION, RADIUS } from './body';
import { tweaks } from './tweaks';

const run = (body: Body, until: () => boolean, most = 3) => {
    let seconds = 0;
    while (!until() && seconds < most) { body.advance(1 / 120); seconds += 1 / 120; }
    return seconds;
};

test('it opens where it is touched first', () => {
    for (const at of [0, 15, 30]) {
        const body = new Body(at);
        body.advance(0.012);
        const open = (s: number) => body.lip(1, s) - body.lip(0, s);
        expect(open(at)).toBeGreaterThan(0.05);
        expect(Math.abs(open(-40))).toBeLessThan(0.01);
    }
});

test('it is one until it has come apart all the way, and then it is two', () => {
    const body = new Body(20);
    body.advance(0.02);
    expect(body.parted).toBe(false);
    run(body, () => body.parted);
    expect(body.outlines().length).toBe(2);
});

test('nothing of it is lost: each of the two is half of the one', () => {
    for (const at of [0, 20, 46]) {
        const body = new Body(at), half = (Math.PI * RADIUS ** 2) / 2;
        run(body, () => {
            for (const side of body.sides) expect(Math.abs(area(side) / half - 1)).toBeLessThan(0.03);
            return body.still;
        });
        expect(body.still).toBe(true);
        expect(body.centre(1).d).toBeCloseTo(HALF_RADIUS + MOTION.gap / 2, 0);
        expect(Math.sqrt(area(body.sides[0]) / Math.PI)).toBeCloseTo(HALF_RADIUS, 0);
    }
});

test('at every end of every tweak it still comes to rest as two', () => {
    for (const row of tweaks) if (row.group === 'dividing' && 'min' in row) for (const value of [row.min, row.max]) for (const at of [0, 40]) {
        const motion = { ...MOTION, [row.key]: value }, body = new Body(at, motion);
        run(body, () => body.still, 6);
        expect([row.key, value, at, body.still]).toEqual([row.key, value, at, true]);
        expect(body.centre(1).d).toBeCloseTo(HALF_RADIUS + motion.gap / 2, 0);
    }
});
