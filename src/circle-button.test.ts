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

test('the QNTX profile is the colours the button has by itself', () => {
    const root = document.createElement('div');
    wear(root, profiles.QNTX!);
    const has = (name: string) => root.style.getPropertyValue(`--circle-button-${name}`);
    expect(['ink', 'line', 'hover', 'green', 'red', 'click', 'orange', 'purple', 'reddish-purple'].map(has)).toEqual(
        ['rgb(223 228 232)', 'rgb(102 102 102)', 'rgb(29 122 76)', 'rgb(181 189 104)', 'rgb(201 88 79)', 'rgb(170 180 255)', 'rgb(224 138 60)', 'rgb(158 116 220)', 'rgb(193 78 181)']);
    expect(has('glass')).toBe('rgb(255 255 255 / 0.05)');
});
