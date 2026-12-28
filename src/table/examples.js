// Ready-made situations for the Strategist's Table. All numbers are invented.
const two = (name, about, who, a, b, text) => ({ name, about, who, opts: [a, b], pay: Object.fromEntries(text.split('/').flatMap((l, r) => l.trim().split(/\s+/).map((c, k) => [`${r}${k}`, c.split(',').map(Number)]))) });
export const EXAMPLES = [
  two('Two shops and their prices', 'Each shop does better by cutting its price, whatever the other does. (A pact would help the shops and hurt their customers.)', ['Your shop', 'Their shop'], ['Cut the price', 'Keep the price'], ['Cut the price', 'Keep the price'], '3,3 9,1/1,9 7,7'),
  two('A shared project', 'It is worth doing only if you both do your part.', ['You', 'Partner'], ['Work hard', 'Coast'], ['Work hard', 'Coast'], '9,9 1,5/5,1 4,4'),
  two('Two drivers, one narrow bridge', 'Each hopes that the other will stop.', ['You', 'Other driver'], ['Drive on', 'Stop'], ['Drive on', 'Stop'], '0,0 9,3/3,9 5,5'),
  two('Where shall we meet?', 'You want to be together, but you like different places.', ['You', 'Friend'], ['Beach', 'Museum'], ['Beach', 'Museum'], '9,6 1,1/1,1 6,9'),
  two('Penalty kick', 'One side wins exactly what the other loses.', ['Kicker', 'Keeper'], ['Aim left', 'Aim right'], ['Dive left', 'Dive right'], '2,8 9,1/8,2 3,7'),
  two('Rock, paper, scissors', 'Three choices, and nowhere to rest.', ['You', 'Them'], ['Rock', 'Paper', 'Scissors'], ['Rock', 'Paper', 'Scissors'], '5,5 0,10 10,0/10,0 5,5 0,10/0,10 10,0 5,5'),
  two('A race to build powerful AI', 'Invented numbers, for exploring. Change them to what you believe, and see what follows.', ['One side', 'Other side'], ['Race', 'Hold back'], ['Race', 'Hold back'], '1,1 7,0/0,7 6,6'),
  { name: 'Three roommates and a dirty kitchen', about: 'Everybody likes it clean. Nobody likes cleaning.', who: ['Ana', 'Ben', 'Caz'], opts: [['Clean', 'Leave it'], ['Clean', 'Leave it'], ['Clean', 'Leave it']], pay: { '000': [7, 7, 7], '001': [5, 5, 9], '010': [5, 9, 5], '011': [2, 6, 6], 100: [9, 5, 5], 101: [6, 2, 6], 110: [6, 6, 2], 111: [3, 3, 3] } },
];
