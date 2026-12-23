/**
 * What the chapter file does not say: which cards belong on one screen, which picture shows them, and wrong
 * options worth thinking about. A chapter without an entry still opens: its cards are grouped by picture.
 */
import { YOGA } from './yogaChapter';

const AR = ['Both are true, and (R) explains (A)', 'Both are true, but (R) does not explain (A)', '(A) is true, but (R) is false', '(A) is false, but (R) is true'];

export const CHAPTERS = {
  'PE12-U01': {
    lede: 'Learn to run a tournament from first plan to final whistle.',
    promises: {
      weak: 'How an event is run, how fixtures are drawn, and who sport is for. One idea at a time.',
      moderate: 'Write full answers heading by heading, and draw fixtures line by line with the marks beside you.',
      topper: 'The one-mark traps, picture questions and small slips that separate 65 from 70.',
    },
    learn: [
      { id: 'posdc', stage: 'Running an event', title: 'Five jobs that run any event', sub: 'Watch one badminton match being organised from nothing.', cards: 'C01-C05', scene: 'event', hack: 'H01', ask: 'moments' },
      { id: 'levels', stage: 'Running an event', title: 'Who gives the orders', sub: 'Three levels: decide, plan, do.', cards: 'C06', scene: 'levels', visual: 'VIS02', ask: 'levels' },
      { id: 'committees', stage: 'Running an event', title: 'Four committees, four kinds of work', sub: 'Open one at a time and follow it before, during and after the event.', cards: 'C07-C10', scene: 'committees', visual: 'VIS03', ask: 'moments' },
      { id: 'sort', stage: 'Running an event', title: 'Send each duty to its committee', sub: 'This exact skill is asked almost every year.', hack: 'H02', ask: 'duties' },
      { id: 'knockout', stage: 'Kinds of tournament', title: 'Knock-out: lose once, go home', sub: 'Play it and watch the formula appear.', cards: 'C11', scene: 'elimination', formulas: 'F01', ask: 'knockout' },
      { id: 'league', stage: 'Kinds of tournament', title: 'League: everyone meets everyone', sub: 'Each line you see is one match.', cards: 'C12', scene: 'roundrobin', formulas: 'F07 F08', ask: 'league' },
      { id: 'combination', stage: 'Kinds of tournament', title: 'Combination: league first, then knock-out', sub: 'How a World Cup handles so many teams.', cards: 'C13', scene: 'combination', visual: 'VIS09' },
      { id: 'compare', stage: 'Kinds of tournament', title: 'The three side by side', sub: 'Cover the table with your mind, then check.', table: 'VIS10', ask: 'compare' },
      { id: 'byes', stage: 'Knock-out fixtures', title: 'Why some teams get a bye', sub: 'Fill the empty seats and the reason is obvious.', cards: 'C14', scene: 'seats', formulas: 'F03 F05 F06', ask: 'byes' },
      { id: 'halves', stage: 'Knock-out fixtures', title: 'Splitting teams and byes in two', sub: 'One spare team goes up. One spare bye goes down.', scene: 'halves', formulas: 'F02 F04', hack: 'H03', ask: 'halves' },
      { id: 'slots', stage: 'Knock-out fixtures', title: 'Where each bye goes', sub: 'Lower, upper, lower, upper. Then one place inward.', scene: 'slots', hack: 'H04' },
      { id: 'seeding', stage: 'Knock-out fixtures', title: 'Seeding keeps the best apart', sub: 'The same draw, with and without it.', cards: 'C15', scene: 'seeding' },
      { id: 'calc', stage: 'Knock-out fixtures', title: 'The six lines above every bracket', sub: 'Up to 2 of the 5 marks come before you draw anything.', scene: 'sixlines', template: 'T01' },
      { id: 'draw', stage: 'Knock-out fixtures', title: 'Run a whole knock-out yourself', sub: 'Tap a team to send it through.', scene: 'bracket' },
      { id: 'cyclic', stage: 'League fixtures', title: 'Cyclic method: pin one, turn the rest', sub: 'One corner never moves. Everyone else shifts one place clockwise.', cards: 'C16', scene: 'cyclic', template: 'T02', hack: 'H05', ask: 'cyclic' },
      { id: 'staircase', stage: 'League fixtures', title: 'Staircase method: one step shorter each time', sub: 'The simplest league fixture, and it never needs a bye.', cards: 'C17', scene: 'staircase' },
      { id: 'tabular', stage: 'League fixtures', title: 'Tabular method: fill above the diagonal', sub: 'New in the syllabus, so expect it.', cards: 'C18', scene: 'tabular', template: 'T03', formulas: 'F09', ask: 'tabular' },
      { id: 'ties', stage: 'League fixtures', title: 'Breaking a tie', sub: 'Change the results and watch two percentages disagree.', cards: 'C19', scene: 'ties', formulas: 'F10', template: 'T04', ask: 'ties' },
      { id: 'walls', stage: 'Sport for everyone', title: 'Inside the walls, outside the walls', sub: 'Intramural and extramural, and why you need both.', cards: 'C20-C21', scene: 'walls', ask: 'walls' },
      { id: 'benefits', stage: 'Sport for everyone', title: 'What community sport gives back', sub: 'Four benefits. Remember them as HSPE.', cards: 'C22', scene: 'benefits', visual: 'VIS13' },
      { id: 'runs', stage: 'Sport for everyone', title: 'Five programmes, five clue words', sub: 'One word in the question tells you which it is.', cards: 'C23-C27', scene: 'runs', visual: 'VIS13', hack: 'H07', ask: 'moments' },
    ],
    // a duty as the paper words it, and the committee that owns it
    duties: [
      ['Buy the footballs and nets', 'Finance'], ['Mark the court lines', 'Technical'], ['Treat an injured player', 'Logistics'], ['Send news to the press', 'Marketing'],
      ['Prepare the fixtures', 'Technical'], ['Arrange stay and food for teams', 'Logistics'], ['Pay the officials', 'Finance'], ['Look after the field once the event is over', 'Technical'],
      ['Bring in sponsors', 'Marketing'], ['Run the opening ceremony', 'Logistics'],
    ],
    levels: [
      ['The Principal is chairperson of an intramural event. Which level is that?', 'Top', 'The top level sets policy.'],
      ['The PE teacher acts as convener. Which level?', 'Middle', 'The middle level turns policy into a working plan.'],
      ['School teachers carry out the orders on the ground. Which level?', 'Lower', 'The lower level does the work on the day.'],
    ],
    compare: [
      ['You have two days and little money. Which tournament?', 'Knock-out', 'Fewest matches, so it saves time and cost.'],
      ['You want the true best team, and time is no problem.', 'League', 'Nobody goes out on one bad day.'],
      ['Teams come from many zones and you still want a fair winner.', 'Combination', 'A league finds the strong teams, a knock-out finishes quickly.'],
    ],
    walls: [
      ['Inter-house badminton', 'Intramural'], ['Zonal athletics meet', 'Extramural'], ['Mass participation', 'Intramural'], ['Peak performance', 'Extramural'],
      ['Open to every student', 'Intramural'], ['Only selected players', 'Extramural'],
    ],
    titles: {
      RP01: 'Planning, Controlling or the grid formula', RP02: 'Explain any two functions of management', RP03: 'What two committees do, and when', RP04: 'Why a league finds the best team',
      RP05: 'Intramural and extramural, compared', RP06: 'Two community programmes', RP07: 'Draw any knock-out fixture', RP08: 'Draw any league fixture',
    },
    recapHeads: [[3, 'Management and committees'], [3, 'Knock-out'], [4, 'League'], [2, 'Sport for everyone']],
    // the right answer always comes from the file; these are the others
    wrong: {
      LM01: ['Matches = $N(N-1)$ is always the single league', 'Both leagues use $N - 1$'],
      LM02: ['Technical Committee', 'Logistics Committee', 'Marketing Committee'],
      LM03: ['Technical Committee', 'First-Aid Committee', 'Finance Committee'],
      LM04: AR,
      LM05: ['Staffing', 'Directing', 'Controlling'],
      LM06: ['Confirming the officials', 'Sending the equipment requisition', 'Settling the bills'],
      LM07: ['Upper Half = $\\frac{N_{B} + 1}{2}$ | Lower Half = $\\frac{N_{B} - 1}{2}$', 'Both halves = $\\frac{N_{B}}{2}$'],
      LM08: ['16 Byes', '8 Byes', '1 Bye'],
      LM09: ['49 squares (7 × 7 grid)', '64 squares (8 × 8 grid)'],
      LM10: ['Peak performance', 'A career in sports', 'Winning for the state'],
      LM11: ['19 August', '28 August', '31 October'],
      LM12: ['Health Run (prowess) vs Run for Fun (brotherhood)', 'Run for Unity (prowess) vs Sports Day (brotherhood)'],
      PID01: ['15-team knock-out, 1 bye', '11-team league by the cyclic method'],
      PID02: ['16-team knock-out, no byes', '11-team knock-out, 5 byes'],
      PID03: ['Cyclic method', 'Tabular method'],
      PID04: ['Staircase method', 'Cyclic method'],
      'CS01-i': ['5 teams', '11 teams'], 'CS01-ii': ['Team 7 vs Team 9', 'Team 4 vs Team 6'], 'CS01-iii': ['8 Byes', '24 Byes'], 'CS01-iv': ['$\\frac{N_{B} - 1}{2}$', '$\\frac{N_{B}}{2}$'],
      'CS02-i': ['Round II', 'Round V'], 'CS02-ii': ['6 rounds', '21 rounds'], 'CS02-iii': ['Round II', 'Round V'], 'CS02-iv': ['42 matches', '6 matches'],
      'CS03-i': ['Logistics Committee', 'Technical Committee'], 'CS03-ii': ['Logistics Committee', 'Finance Committee'], 'CS03-iii': ['Technical Committee', 'Finance Committee'], 'CS03-iv': ['Technical Committee', 'Marketing Committee'],
    },
    // the answer as an option, where the file adds a note after it
    right: {
      LM01: '$N(N-1)$ is the double league. The single league is $\\frac{N(N-1)}{2}$', LM04: AR[2], LM06: 'Maintaining the playing field',
      PID01: '11-team knock-out, 5 byes', PID02: '15-team knock-out, 1 bye', PID03: 'Staircase method', PID04: 'Tabular method',
    },
    // the practice file turns this wheel the wrong way in round 2; the method says clockwise
    fixes: { CH1_LA_03: ['5-2, 4-3, 1-Bye', '2-1, 3-5, 4-Bye'] },
    pictures: { WN01: ['bracket', 11], WN02: ['cyclic', 7], WN03: ['tabular', 6], WN04: ['sixlines', 25], WN05: ['ties'], CS01: ['bracket', 11], CS02: ['cyclic', 7], RP07: ['bracket', 13], RP08: ['cyclic', 6], RP03: ['committees'], RP01: ['event'], RP02: ['event'] },
  },
  'PE12-U03': YOGA,
};
