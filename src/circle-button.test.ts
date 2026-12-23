import { beforeAll, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { between, circleButton, earth, fingerprint, key, verdict } from './circle-button';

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
    for (const drawing of [fingerprint(), key()]) {
        const button = circleButton(drawing, 'Sign in', () => {});
        expect(button.children.length).toBe(1);
        expect(button.getAttribute('aria-label')).toBe('Sign in');
    }
});

test('white until it is answered, and one answer at a time', () => {
    const button = circleButton(fingerprint(), 'Sign in', () => {});
    expect(button.className).toBe('circle-button');
    verdict(button, 'yes');
    expect(button.className).toBe('circle-button circle-button-yes');
    verdict(button, 'no');
    expect(button.className).toBe('circle-button circle-button-no');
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
