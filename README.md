# circle-button

"the fingerprint is a roudn thing button you press"

"why isnt this circle-button its own repo, publicly under teranos/circle-button"
"and both projects use the real one."
"and i think the real one is still just the QNTX one, with the things added onto it that were needed for laye.ground.institute"

「[Opus 5.6] Left teranos/QNTX-Web `ts/door.ts` and `css/door.css` with its history.」

## Taking it

    bun add github:teranos/circle-button

    import { circleButton, connector, fingerprint, verdict } from 'circle-button';

「[Opus 5.6] `src/circle-button.css` is the look. The page sets `data-mood` (`hover`, `click`, `commit`) on anything around the button.」

「[Opus 5.6] A page with no build of its own takes `dist/circle-button.js`, which `bun run build` writes: the look is in it, and `circleButton` is on the page.」

「[Opus 5.6] `circle-button-lit` is the ring laye.ground.institute wears, and `between` goes from one drawing to another inside it.」

"well, the fixed one would be just like a profile in tweak terms"

「[Opus 5.6] `circle-button/tweaks` has every number of the button for teranos/tweak, the profiles `laye` and `QNTX`, and `wear`, which puts one on the page.」

"It needs to separate on the touch point"
"they have to be real and also be really coming from the one button"
"think Meiosis"
"what is usefull is if it split in a way that you have two of them, one above the other, and that its still a smooth transition to that state."
"another way is, horizontal, so they are next to each other"
"the consumer of the button ultimately decides"

    import { splitting } from 'circle-button/split';

    page.append(splitting(earth(), 'connect', [
        { drawing: connector(), label: 'Connector', onPress: button => { connect(); verdict(button, 'orange', 'waiting for you'); } },
        { drawing: face(), label: 'Passkey', onPress: signIn },
    ], { rest: 'above' })); // or 'beside'

"the button should communicate back that it is pending that user action to complete (orange)"
"the orange happens when you click on it"
"and green when it knows its connected"

"more purplish"
"more reddish purple"

「[Opus 5.6] `verdict` takes `orange`, `green`, `red`, `purple`, `reddish-purple`, or null for none of them, on any circle button and at any moment, also while it divides.」

    verdict(button, 'green', 'connected'); // is green, and is called "Connector, connected"

「[Opus 5.6] One call sets the colour and what a screen reader calls the button. The page says what the colour means, because the button does not know. Without words it is called by its colour. It stays until the page gives another, so whether it is still true is the page's to keep.」

「[Opus 5.6] Once it divides the place has `--circle-button-half`, how large each of the two is, and `--circle-button-half-away`, how far from the middle it rests.」
