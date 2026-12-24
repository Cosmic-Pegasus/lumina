/** The questions a page asks. Those with numbers are worked out here, so every one of them is right. */
import { shuffled } from '../maths/MathBits';
import { knockout, league } from './fixtures';
import { fmt } from './peText';
import { POSES } from './visuals/yoga/poses';

/** A question from its right answer and some wrong ones. */
export const ask = (id, text, answer, wrong, why, more) => ({
  id, ask: text, answer: String(answer), why, ...more,
  options: shuffled([...new Set([answer, ...wrong].map(String))].map((t) => ({ id: t, text: t })), id),
});

const nums = (id, text, right, wrong, why) => ask(id, text, right, wrong.filter((x) => x !== right && x >= 0), why);

export const ASK = {
  moments: ({ cards }) => {
    const names = cards.map((c) => c.board_heading);
    return cards.map((c) => ask(c.id, c.sport_example, c.board_heading, shuffled(names.filter((x) => x !== c.board_heading), c.id).slice(0, 3), c.plain_line, { whyLabel: c.board_heading, title: 'Which one is this?' }));
  },
  levels: (_, { extra }) => extra.levels.map(([q, a, why], i) => ask(`lv${i}`, q, a, ['Top', 'Middle', 'Lower'], why)),
  compare: (_, { extra }) => extra.compare.map(([q, a, why], i) => ask(`cp${i}`, q, a, ['Knock-out', 'League', 'Combination'], why)),
  knockout: () => [
    nums('ko1', '16 teams enter a knock-out. How many matches?', 15, [16, 8], '15 teams must lose once each, so $16 - 1 = 15$.'),
    nums('ko2', 'A knock-out had 22 matches. How many teams played?', 23, [22, 11], 'Work backwards. $N - 1 = 22$, so $N = 23$.'),
    ask('ko3', 'What is the main weakness of a knock-out?', 'A strong team can go out on one bad day', ['It takes too many days', 'It costs the most'], 'That is why it may not find the true best team.'),
  ],
  league: () => [
    nums('lg1', '6 teams play a single league. How many matches?', league(6).single, [30, 5], '$\\frac{6 \\times 5}{2} = 15$.'),
    nums('lg2', 'The same 6 teams play a double league. How many now?', league(6).double, [15, 36], 'Every pair meets twice, so do not halve it: $6 \\times 5 = 30$.'),
    nums('lg3', '7 teams, single league. How many rounds?', league(7).rounds, [6, 21], '7 is odd, so there are as many rounds as teams. One team rests in each round.'),
  ],
  byes: () => [
    nums('by1', '13 teams. How many byes?', knockout(13).byes, [5, 13], 'The next power of 2 is 16, and $16 - 13 = 3$.'),
    nums('by2', '16 teams. How many byes?', 0, [16, 8], '16 is already a power of 2. Never subtract it from 32.'),
    nums('by3', '25 teams. How many rounds?', knockout(25).rounds, [4, 24], '$2^{5} = 32$ is the next power of 2, so there are 5 rounds.'),
  ],
  halves: () => [
    nums('hv1', '13 teams. How many in the upper half?', 7, [6, 8], 'The spare team goes up: $\\frac{13+1}{2} = 7$.'),
    nums('hv2', '13 teams give 3 byes. How many byes in the lower half?', 2, [1, 3], 'The spare bye goes down: $\\frac{3+1}{2} = 2$.'),
    ask('hv3', 'Why does the lower half get the spare bye?', 'Because the first bye goes to the last team of the lower half', ['Because the lower half always has more teams', 'It is decided by toss'], 'Byes start at the bottom, so the lower half is always served first.'),
  ],
  cyclic: () => [
    ask('cy1', '7 teams, cyclic method. What do you pin at the top right?', 'The bye', ['Team 1', 'Team 7'], 'An odd number needs a bye, and the bye is what stays fixed.'),
    ask('cy2', '8 teams, cyclic method. What do you pin?', 'Team 1', ['The bye', 'Team 8'], 'An even number has no bye, so Team 1 is fixed.'),
    ask('cy3', '7 teams. The bye faces Team 5 in round 3. Who rests in round 4?', 'Team 4', ['Team 6', 'Team 3'], 'The resting team drops by one each round.'),
  ],
  tabular: () => [
    ask('tb1', '6 teams. How many squares in the grid?', '49', ['36', '64'], '6 is even: $(6+1)^{2} = 49$.'),
    ask('tb2', '7 teams. How many squares?', '81', ['64', '49'], '7 is odd, so a row and column for the bye are added too: $(7+2)^{2} = 81$.'),
    ask('tb3', 'Where do the round numbers go?', 'Only above the diagonal', ['Only below the diagonal', 'In every square'], 'Below the line you would write each match a second time.'),
  ],
  ties: () => [
    ask('ti1', 'A team has 14 points out of a possible 20. British percentage?', '70%', ['80%', '14%'], '$\\frac{14}{20} \\times 100 = 70\\%$.'),
    ask('ti2', 'A team wins 4 of its 5 matches. American percentage?', '80%', ['70%', '40%'], '$\\frac{4}{5} \\times 100 = 80\\%$.'),
    ask('ti3', 'Which method gives nothing for a draw?', 'American', ['British', 'Both'], 'American counts wins only. British counts points, and a draw earns one.'),
  ],
};

/** The chapter's own questions: [question, answer, wrong options, why, pose to show]. */
export const own = (list, seed) => list.map(([q, a, wrong, why, pose], i) => ask(`${seed}${i}`, q, a, wrong, why, { pose }));

/** Which pose is this? The wrong answers are its own neighbours, so the picture has to be read. */
export const poseQuiz = (ids) => ids.map((id, i) => ask(`ps${id}`, 'Which pose is this?', POSES[id].name, shuffled(ids.filter((x) => x !== id), `${id}${i}`).slice(0, 2).map((x) => POSES[x].name), `${POSES[id].en}. ${POSES[id].frames[POSES[id].show].say}`, { whyLabel: POSES[id].name, pose: id }));

export const SORTS = {
  duties: ({ extra }) => ({ bins: ['Technical', 'Logistics', 'Finance', 'Marketing'], items: extra.duties }),
  walls: ({ extra }) => ({ bins: ['Intramural', 'Extramural'], items: extra.walls }),
};

/** One part of a case study, or a trap: the file's answer among a few wrong ones. */
export const quiz = (data, id, text, answer, why, more) => ask(id, text, data.extra.right?.[id] || answer.replace(/\.$/, ''), data.extra.wrong?.[id] || [], why, more);

/** "Organising designs jobs…; Staffing recruits…" → [name, what is true of it] pairs. */
export function sides(ck) {
  const names = ck.title.replace(/\s*\([^)]*\)/g, '').replace(/\bteams\b/i, 'Teams').split(' vs ').map((x) => x.trim());
  const parts = ck.one_second_hook.split(/;\s+/);
  return parts.map((p, i) => {
    const m = /^(Odd Teams|Odd Byes|[A-Z][\w-]*)\s*(:|=)?\s*(.*?)\.?$/.exec(p);
    const name = names.length === parts.length ? names[i] : m?.[1];
    return [fmt(m ? m[3].replace(/^is /, '') : p), /Teams|Byes/.test(m?.[1] || '') ? m[1] : m && names.find((x) => x.toLowerCase().includes(m[1].toLowerCase())) || name];
  });
}
