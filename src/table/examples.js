// Ready-made situations for the Strategist's Table. All numbers are invented.
const two = (name, about, who, a, b, text, more = {}) => ({ ...more, name, about, who, opts: [a, b], pay: Object.fromEntries(text.split('/').flatMap((l, r) => l.trim().split(/\s+/).map((c, k) => [`${r}${k}`, c.split(',').map(Number)]))) });
const RACE = ['Race', 'Hold back'];
export const EXAMPLES = [
  two('Two shops and their prices', 'Each shop does better by cutting its price, whatever the other does. (A pact would help the shops and hurt their customers.)', ['Your shop', 'Their shop'], ['Cut the price', 'Keep the price'], ['Cut the price', 'Keep the price'], '3,3 9,1/1,9 7,7', { link: 'same' }),
  two('A shared project', 'It is worth doing only if you both do your part.', ['You', 'Partner'], ['Work hard', 'Coast'], ['Work hard', 'Coast'], '9,9 1,5/5,1 4,4', { link: 'same' }),
  two('Two drivers, one narrow bridge', 'Each hopes that the other will stop.', ['You', 'The other driver'], ['Drive on', 'Stop'], ['Drive on', 'Stop'], '1,1 9,3/3,9 6,6', { link: 'same' }),
  two('Where shall we meet?', 'You want to be together, but you like different places.', ['You', 'Friend'], ['Beach', 'Museum'], ['Beach', 'Museum'], '9,6 1,1/1,1 6,9'),
  two('Penalty kick', 'One side wins exactly what the other loses.', ['Kicker', 'Keeper'], ['Aim left', 'Aim right'], ['Dive left', 'Dive right'], '2,8 9,1/8,2 3,7', { link: 'duel' }),
  two('Rock, paper, scissors', 'Three choices, and nowhere to rest.', ['You', 'Your rival'], ['Rock', 'Paper', 'Scissors'], ['Rock', 'Paper', 'Scissors'], '5,5 0,10 10,0/10,0 5,5 0,10/0,10 10,0 5,5', { link: 'duel' }),
  // Three ways to see the same race. None is marked as the right one.
  two('The AI race, if the winner takes all', 'One of three views. Here, being first is the best thing that can happen, and falling behind is the worst. Invented numbers.', ['One side', 'The other side'], RACE, RACE, '3,3 8,1/1,8 6,6', { link: 'same', claims: ['warlike', 'nolead', 'trap'] }),
  two('The AI race, if both fear losing control', 'One of three views. Here, racing alone is dangerous too, so both like holding back best. Invented numbers.', ['One side', 'The other side'], RACE, RACE, '3,3 6,1/1,6 8,8', { link: 'same', claims: ['p_first', 'bothlose', 'seepause'] }),
  two('The AI race, if each bets that the other will give way', 'One of three views. Here, two racers bring on the worst ending, but racing alone still pays. Invented numbers.', ['One side', 'The other side'], RACE, RACE, '1,1 8,3/3,8 6,6', { link: 'same', claims: ['nerveclaim', 'certain'] }),
  two('The AI race, with a third choice', 'Powerful tools that people control, as a choice between racing and stopping. Invented numbers.', ['One side', 'The other side'], ['Race', 'Tools', 'Stop'], ['Race', 'Tools', 'Stop'], '2,2 4,1 4,0/1,4 8,8 6,4/0,4 4,6 5,5', { link: 'same', claims: ['p_dials', 'p_convert', 'p_china'] }),
  { name: 'Three roommates and a dirty kitchen', about: 'Everybody likes it clean. Nobody likes cleaning.', link: 'same', who: ['Ana', 'Ben', 'Caz'], opts: [['Clean', 'Leave it'], ['Clean', 'Leave it'], ['Clean', 'Leave it']], pay: { '000': [7, 7, 7], '001': [5, 5, 9], '010': [5, 9, 5], '011': [2, 6, 6], 100: [9, 5, 5], 101: [6, 2, 6], 110: [6, 6, 2], 111: [3, 3, 3] } },
];
