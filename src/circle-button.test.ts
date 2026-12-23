import { beforeAll, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { circleButton, fingerprint, key, verdict } from './circle-button';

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
