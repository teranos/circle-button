// 「[Opus 5.6] For a page with no build of its own: one file, its look in it, `circleButton` on the page.」
import css from './src/circle-button.css' with { type: 'text' };
import * as button from './src/circle-button';
import { splitting } from './src/split';
import * as tweaks from './src/tweaks';

const style = document.createElement('style');
style.textContent = css as unknown as string;
document.head.prepend(style);
Object.assign(globalThis, { circleButton: { ...button, ...tweaks, splitting } });
