# circle-button

"the fingerprint is a roudn thing button you press"

"why isnt this circle-button its own repo, publicly under teranos/circle-button"
"and both projects use the real one."
"and i think the real one is still just the QNTX one, with the things added onto it that were needed for laye.ground.institute"

「[Opus 5.6] Left teranos/QNTX-Web `ts/door.ts` and `css/door.css` with its history.」

## Taking it

    bun add github:teranos/circle-button

    import { circleButton, connector, fingerprint, verdict } from 'circle-button';

「[Opus 5.6] `src/circle-button.css` is the look. The page sets `data-mood` (`hover`, `committed`) on anything around the button.」

「[Opus 5.6] A page with no build of its own takes `dist/circle-button.js`, which `bun run build` writes: the look is in it, and `circleButton` is on the page.」

「[Opus 5.6] `circle-button-lit` is the ring laye.ground.institute wears, and `between` goes from one drawing to another inside it.」

"well, the fixed one would be just like a profile in tweak terms"

「[Opus 5.6] `circle-button/tweaks` has every number of the button for teranos/tweak, the profiles `laye` and `QNTX`, and `wear`, which puts one on the page.」

"It needs to separate on the touch point"
"they have to be real and also be really coming from the one button"

    import { splitting } from 'circle-button/split';

    page.append(splitting(fingerprint(), 'Start', [
        { drawing: connector(), label: 'Connector', onPress: connect },
        { drawing: fingerprint(), label: 'Passkey', onPress: signIn },
    ]));
