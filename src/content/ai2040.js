// What the AI 2040 report (AI Futures Project) says, in our words, with its page and how firmly it is meant.
// kind: fact = stated as fact, forecast = a prediction, opinion = the authors' judgement, model = this game's own illustration
export const KINDS = { fact: 'Stated as fact', forecast: 'Forecast', opinion: 'Opinion', model: 'This game\u2019s own model' };
export const CLAIMS = [
  { id: 'race', kind: 'fact', page: 2, text: 'AI companies are racing one another to build systems that outdo people at everything.' },
  { id: 'nolead', kind: 'forecast', page: 3, text: 'Whoever is ahead will probably not be far ahead, and will probably not slow down alone to reduce the danger.' },
  { id: 'lesser', kind: 'opinion', page: 3, text: 'The authors\u2019 best guess is that company leaders see the danger and press on, perhaps because each believes they are safer hands than their rivals.' },
  { id: 'seepause', kind: 'forecast', page: 7, text: 'In the report\u2019s imagined 2029, neither the US nor China wants to pause its own AI training unless it can see the other side pausing too.' },
  { id: 'compatible', kind: 'opinion', page: 43, text: 'The authors are not certain, but expect that a deal with checking built in would suit almost everyone\u2019s interests, China included.' },
  { id: 'bothlose', kind: 'forecast', page: 10, text: 'If the race simply runs on, the authors think the likeliest result is that great numbers of people lose their power or their lives. On that view, every side can lose at once.' },
  { id: 'secrecy', kind: 'forecast', page: 3, text: 'The authors expect the leading companies to become more closed than they were in 2026 as the race tightens.' },
  { id: 'noplanner', kind: 'forecast', page: 10, text: 'Even under the report\u2019s favoured plan, each country still makes its own rules for AI. Nobody stands above them all with the power to enforce.' },
  { id: 'trap', kind: 'opinion', page: 6, text: 'Being too fearful of rivals is a known bias, the authors say. Treating the race as winner-takes-all shuts out ways to cooperate and can make itself come true. They add that two countries might even slow down step by step, building trust, with no enforced deal at all.' },
  { id: 'warlike', kind: 'forecast', page: 79, text: 'In the report\u2019s sabotage story, leaders come to see falling behind in AI as being like losing a world war, and that tempts them to talk themselves into trusting unsafe machines.' },
  { id: 'inspectors', kind: 'forecast', page: 8, text: 'In the favoured plan, rivals send inspectors to each other\u2019s sites. Before the first year ends, both feel sure that almost nothing is hidden: at most roughly 1 percent of AI computing power.' },
  { id: 'covert', kind: 'opinion', page: 45, text: 'The authors think a secret project is unlikely to pay: anything tiny enough to escape notice could not gain a large lead.' },
  { id: 'notrust', kind: 'forecast', page: 7, text: 'In the report\u2019s story the US and China sign a deal *without* trusting each other. Checking takes the place of trust, though it needs time to set up.' },
  { id: 'nerveclaim', kind: 'forecast', page: 66, text: 'In one failed version of the deal, the bolder government keeps pressing on, betting that the more careful ones will not dare to stop it. They must then give in or raise the stakes.' },
  { id: 'certain', kind: 'forecast', page: 58, text: 'In another, one power rushes ahead and the rest follow, because a chance of dangerous AI seems better to them than a sure world war.' },
  { id: 'lasting', kind: 'fact', page: 50, text: 'Treaties end. The report points to the START arms treaties, which came apart after about thirty years, and warns that a broken AI deal would set the race going again.' },
  { id: 'scuttle', kind: 'forecast', page: 13, text: 'In the favoured plan, rivals agree in advance that if the deal breaks down, the new computing centres are to be destroyed, so that nobody can use them to sprint ahead.' },
  { id: 'shares', kind: 'forecast', page: 18, text: 'In the story, shares of future robots and computing power are bargained out: 35 percent for the US, 20 for China and 45 for everyone else.' },
  { id: 'openpay', kind: 'forecast', page: 53, text: 'If all AI research were public, the authors expect that companies would gain less from secret breakthroughs, and more from good products and from ways to make AI easier to understand.' },
  { id: 'dissent', kind: 'opinion', page: 82, text: 'The authors disagree among themselves. Asked how likely it is that AI escapes control under a brief-slowdown plan, their own guesses run from roughly 20 to roughly 70 percent.' },
  { id: 'actuallygood', kind: 'opinion', page: 3, text: 'The authors say that settling for the lesser evil is not enough here, because the chance of catastrophe is too high, and that people should argue for a plan that is truly good.' },
];
