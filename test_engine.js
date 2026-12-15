// Checks the engine inside index.html without a browser. Run: node test_engine.js
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const start = html.indexOf('/*ENGINE-START*/');
const end = html.indexOf('/*ENGINE-END*/');
if (start < 0 || end < 0) { console.error('engine markers missing'); process.exit(1); }
const engine = html.slice(start + '/*ENGINE-START*/'.length, end);

const mod = { exports: {} };
new Function('module', 'exports', engine + '\nmodule.exports={num,fmt,fmtShort,fmtHours,computeQuote,explainSentence,paragraphText,gapSentence,DEFAULTS,numberWord};')(mod, mod.exports);
const E = mod.exports;

let failures = 0;
function check(name, got, want) {
  const ok = String(got) === String(want);
  if (!ok) { failures++; console.log('FAIL ' + name + '\n  got:  ' + got + '\n  want: ' + want); }
  else { console.log('ok   ' + name); }
}

// 1. An empty form gives the worked example, not a blank or a NaN.
const empty = E.computeQuote({});
const example = E.computeQuote(E.DEFAULTS);
check('empty form quotes the example', E.fmtShort(empty.fee, '$'), '$2,020');
check('empty form equals the prefilled form', JSON.stringify(empty), JSON.stringify(example));

// 2. Blank and junk fields fall back to the example rather than to zero.
check('blank hours falls back', E.computeQuote({ hours: '' }).fee, empty.fee);
check('junk hours falls back', E.computeQuote({ hours: 'abc' }).fee, empty.fee);
check('negative hours falls back', E.computeQuote({ hours: '-4' }).fee, empty.fee);

// 3. The arithmetic of the worked example.
check('fee', E.fmtShort(empty.fee, '$'), '$2,020');
check('real hourly', E.fmt(empty.realHourly, '$'), '$51.11');
check('hours the job takes', empty.allHours, 36);
check('naive quote', E.fmtShort(empty.naiveFee, '$'), '$1,480');
check('naive hourly', E.fmt(empty.naiveHourly, '$'), '$36.11');
check('the gap', E.fmtShort(empty.gap, '$'), '$540');

// 4. The paragraph names the rounds in words and carries the price.
const para = E.paragraphText(empty, '$');
check('paragraph carries the price', para.indexOf('$2,020') > -1, true);
check('paragraph says two rounds', para.indexOf('two rounds') > -1, true);
check('paragraph leaves payment terms out', /payment|deposit|invoice|30 days/i.test(para), false);

// 5. A zero-contingency, no-revision, no-admin job collapses to the naive quote.
const flat = E.computeQuote({ hours: 10, rate: 400, materials: 0, rounds: 0, perRound: 0, admin: 0, contingency: 0 });
check('flat job fee', flat.fee, 500);
check('flat job gap is zero', Math.round(flat.gap * 100), 0);
check('flat job sentence says so', E.gapSentence(flat, '$').indexOf('the same number') > -1, true);

// 6. Numbers typed the European way.
check('comma decimal', E.num('1.200,50'), 1200.5);
check('dot thousands', E.num('1,200.50'), 1200.5);

// 7. Zero hours does not divide by zero.
const zero = E.computeQuote({ hours: 0, rounds: 0, perRound: 0, admin: 0, contingency: 0 });
check('zero hours has no NaN', isFinite(zero.realHourly), true);

// 8. One round reads as "one round".
check('one round in words', E.numberWord(1), 'one');

// 9. The sentence reads as prose: no missing space after a full stop, and hours not money.
const sent = E.explainSentence(empty, '$');
check('sentence has no full stop jammed against a digit', /[a-z]\.\d/.test(sent), false);
check('sentence prices hours, not money', sent.indexOf('36.8 hours') > -1, true);
check('sentence opens with the hourly rate', sent.indexOf('so $50.00 an hour') > -1, true);

// 10. No zero or empty clauses in the paragraph or the sub-line.
const noMaterials = E.computeQuote({ materials: 0 });
check('no "$0 of materials" in the paragraph', noMaterials && E.paragraphText(noMaterials, '$').indexOf('$0') === -1, true);
const noRounds = E.computeQuote({ rounds: 0, perRound: 0 });
check('no revisions clause when there are none', /revision/.test(E.paragraphText(noRounds, '$')), false);
check('paragraph still ends with the scope sentence', E.paragraphText(noRounds, '$').indexOf('revised estimate') > -1, true);
const bare = E.computeQuote({ rounds: 0, perRound: 0, materials: 0 });
check('bare paragraph reads cleanly', E.paragraphText(bare, '$'), 'The price for this is $1,495. That covers the work as described. If anything outside that comes up, I will send you a revised estimate before doing the extra work.');

if (failures) { console.log('\n' + failures + ' failed'); process.exit(1); }
console.log('\nall checks passed');
