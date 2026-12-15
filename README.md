# What to quote, and what it pays you

A free, single-file calculator for someone who works alone: put in the hours you think a job takes, your day rate, what you pay for materials, the revisions you include and the admin around the job, and get two numbers back.

- **The price to quote**, built from the hours, the revisions, the contingency and the materials.
- **What it pays you an hour** once every hour the job takes is counted, including the admin.
- **The paragraph for the proposal**, as text you can copy, edit and send.

It opens with the example numbers already filled in, so the page answers before it asks for anything. Empty or unreadable fields fall back to the example rather than to a blank.

No signup, no email, no cookies, no analytics of its own, no backend. The page is one HTML file with no external requests apart from the visit counter on the site.

## How the sum works

    hourly      = day rate / 8
    revisions   = rounds x hours a round
    billable    = (hours + revisions) x (1 + contingency / 100)
    quote       = billable x hourly + materials
    all hours   = hours + revisions + admin
    real hourly = (quote - materials) / all hours

The last line is the point of the page. A quote built only from `hours x hourly + materials` looks fine and quietly pays less per hour, because the revisions and the admin are real hours that the price has to cover.

With the example numbers (26 hours, a 400 day rate, 180 of materials, two rounds of three hours, four hours of admin, 15% contingency) the quote is 2,020, which pays 51.11 an hour across the 36 hours the job takes. Quoted the obvious way it would be 1,480, which pays 36.11 an hour. The difference is 540.

## Run it

Open `index.html`. That is the whole thing.

Live at https://coldstartkits.github.io/quote-checker/

## Checks

`node test_engine.js` reads the block between the `ENGINE-START` and `ENGINE-END` markers out of `index.html` and checks the arithmetic, the empty-form behaviour and the paragraph. It needs Node and nothing else.

MIT licensed.
