import { beforeAll, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { between, circleButton, earth, face, fingerprint, key, verdict } from './circle-button';
import { profiles, tweaks, wear } from './tweaks';

beforeAll(() => { Object.assign(globalThis, { document: new Window().document }); });

test('one press is one press', () => {
    let pressed = 0;
    const button = circleButton(fingerprint(), 'Sign in', () => { pressed++; });
    button.click();
    expect(pressed).toBe(1);
    button.disabled = true;
    button.click();
    expect(pressed).toBe(1);
});

test('it is one button with one drawing, and says what it is', () => {
    for (const drawing of [fingerprint(), face(), key()]) {
        const button = circleButton(drawing, 'Sign in', () => {});
        expect(button.children.length).toBe(1);
        expect(button.getAttribute('aria-label')).toBe('Sign in');
    }
});

test('white until it is answered, and one answer at a time', () => {
    const button = circleButton(fingerprint(), 'Sign in', () => {});
    expect(button.className).toBe('circle-button');
    verdict(button, 'green');
    expect(button.className).toBe('circle-button circle-button-green');
    verdict(button, 'orange');
    expect(button.className).toBe('circle-button circle-button-orange');
    verdict(button, 'red');
    expect(button.className).toBe('circle-button circle-button-red');
    verdict(button, 'purple');
    expect(button.className).toBe('circle-button circle-button-purple');
    verdict(button, 'reddish-purple');
    expect(button.className).toBe('circle-button circle-button-reddish-purple');
    verdict(button, null);
    expect(button.className).toBe('circle-button');
});

test('what it is called is what it shows, whichever answer came before', () => {
    const button = circleButton(fingerprint(), 'Connector', () => {}), called = () => button.getAttribute('aria-label');
    verdict(button, 'orange', 'waiting for you');
    expect(called()).toBe('Connector, waiting for you');
    verdict(button, 'green', 'connected');
    expect(called()).toBe('Connector, connected');
    verdict(button, 'green', 'connected');
    expect(called()).toBe('Connector, connected');
    verdict(button, 'reddish-purple');
    expect(called()).toBe('Connector, reddish purple');
    verdict(button, 'red', ' ');
    expect(called()).toBe('Connector, red');
    verdict(button, null);
    expect(called()).toBe('Connector');
    button.setAttribute('aria-label', 'Calendar');
    verdict(button, 'green', 'connected');
    expect(called()).toBe('Calendar, connected');
});

test('from one drawing to the other it is still one button', () => {
    const from = earth(), to = fingerprint(), button = circleButton(from, 'connect', () => {});
    between(button, from, to, 0.25);
    expect([...button.children]).toEqual([from, to] as never);
    expect([from.style.strokeOpacity, to.style.strokeOpacity]).toEqual(['0.750', '0.250']);
    between(button, from, to, 1);
    expect([...button.children]).toEqual([to] as never);
    expect(to.style.strokeOpacity).toBe('');
    between(button, from, to, 0);
    expect([...button.children]).toEqual([from] as never);
});

test('each profile has every tweak, inside its range, and nothing else', () => {
    for (const look of Object.values(profiles)) {
        expect(Object.keys(look).sort()).toEqual(tweaks.map((t) => t.key).sort());
        for (const t of tweaks) if ('min' in t) {
            expect(look[t.key]).toBeGreaterThanOrEqual(t.min);
            expect(look[t.key]).toBeLessThanOrEqual(t.max);
        }
    }
});

// "Orange should be an orange band."
test('a colour with a name stays that colour at both ends of its hue', () => {
    const root = document.createElement('div');
    const at = (key: string, end: 'min' | 'max') => {
        const t = tweaks.find((t) => t.key === `${key}Hue`)!;
        if (!('min' in t)) throw new Error(`${key} has no hue`);
        wear(root, { ...profiles.laye!, [t.key]: t[end], [`${key}Much`]: 100, [`${key}Light`]: 50 });
        const name = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
        return root.style.getPropertyValue(`--circle-button-${name}`).match(/\d+/g)!.map(Number) as [number, number, number];
    };
    for (const end of ['min', 'max'] as const) {
        const [or, og, ob] = at('orange', end);
        expect([or, ob]).toEqual([255, 0]); expect(og).toBeGreaterThan(70); expect(og).toBeLessThan(180);
        const [pr, pg, pb] = at('purple', end);
        expect([pg, pb]).toEqual([0, 255]); expect(pr).toBeGreaterThan(30); expect(pr).toBeLessThan(200);
        const [mr, mg, mb] = at('reddishPurple', end);
        expect(mg).toBe(0); expect(Math.min(mr, mb)).toBeGreaterThan(140);
        const [gr, gg, gb] = at('green', end);
        expect(gg).toBe(255); expect(Math.max(gr, gb)).toBeLessThan(255);
        const [rr, rg, rb] = at('red', end);
        expect(rr).toBe(255); expect(Math.max(rg, rb)).toBeLessThan(70);
    }
});

// "I lock them in."
test('laye has the two purples as they were locked', () => {
    const root = document.createElement('div');
    wear(root, profiles.laye!);
    expect(['purple', 'glass-purple', 'reddish-purple', 'glass-reddish-purple'].map((name) => root.style.getPropertyValue(`--circle-button-${name}`))).toEqual(
        ['rgb(117 65 233)', 'rgb(117 65 233 / 0.28)', 'rgb(217 17 141)', 'rgb(217 17 141 / 0.39)']);
});

test('the QNTX profile is the colours the button has by itself', () => {
    const root = document.createElement('div');
    wear(root, profiles.QNTX!);
    const has = (name: string) => root.style.getPropertyValue(`--circle-button-${name}`);
    expect(['ink', 'line', 'hover', 'green', 'red', 'click', 'orange', 'purple', 'reddish-purple'].map(has)).toEqual(
        ['rgb(223 228 232)', 'rgb(102 102 102)', 'rgb(29 122 76)', 'rgb(181 189 104)', 'rgb(201 88 79)', 'rgb(170 180 255)', 'rgb(224 138 60)', 'rgb(158 116 220)', 'rgb(193 78 181)']);
    expect(has('glass')).toBe('rgb(255 255 255 / 0.05)');
});
