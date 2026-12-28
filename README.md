# Breadcrumbs

Can a message be hidden in the order of the 26 letters, and unwound again? How far does that go?

Live at https://junkerfamily.github.io/breadcrumbs/

- `docs/` is the whole website. Open `docs/index.html`, no build step.
  - `engine.js`: the reversible party room (rANS on a number from 0 to 26!-1, shown as a seating order)
  - `words.js`: what the room knows about English
  - `app.js`, `style.css`: the page
- `experiments/` holds the tests behind every number on the page. Run any with `node experiments/<file>`.
  1. `1-roundtrip.js`: messages in, seating order only, messages out
  2. `2-rulebooks.js`: a million random rulebooks against the 720-seat ceiling
  3. `3-filler.js`: check for uniqueness after each step, add filler if stuck
  4. `4-sentences.js`: how much English fits, on 40 independent sentences
  5. `5-run-it-twice.js`: compressing compressed data
  6. `6-mutating-key.c`, `6-table.js`, `6-ceiling.js`, `6-who-came-before.js`: Dan's fixed-size key that letters mutate (page: `docs/key.html`)
  7. `7-jumble.c`, `7-page-check.js`: a reversible jumble after every Nth letter, and a check of the page's own unwinder
  8. `8-words.c`, `8-page-check.js`: messages made only of 5-letter words
  9. `9-three-words.c`: unwinding three 5-letter words (15 letters) from the key alone, checked against every possible three-word message
  10. `10-last-word.c`: if the last five letters make a real word, how often is it the right one?
