/** A chemistry step as cards for guided/Cards.jsx, whichever branch it belongs to. */
import { nameFor, tidyNote } from './chemNames';
import { INORGANIC } from './pagesInorganic';
import { ORGANIC } from './pagesOrganic';
import { PHYSICAL } from './pagesPhysical';

const OWN = { inorganic: INORGANIC, organic: ORGANIC };
const makerOf = (step, data) => OWN[data.branch]?.[step.kind] || PHYSICAL[step.kind];

export const pagesOf = (step, data) => makerOf(step, data)(step.payload, { data, level: step.levelNum });

/** What the student meets first in a step. */
export const nameOfPage = (step, data) => pagesOf(step, data).cards[0].name || step.friendlyTitle;

/** One name for the list of steps, and one for the page itself. */
export function withNames(step, data) {
  if (step.kind === 'names') return { ...step, friendlyTitle: 'Which molecule is this?', listName: step.title.replace(/^.*part (\d).*$/, 'Know the molecule, set $1') };
  const all = (Array.isArray(step.payload) ? step.payload : []).map((x) => nameFor(data, x.id, x.title || x.term || x.reagents || x.reagent)).filter(Boolean);
  const own = all[0] || nameFor(data, step.id.replace(/^L\d-/, ''), step.title);
  const list = all.join(', ');
  return { ...step, subtitle: tidyNote(step.subtitle), friendlyTitle: own, listName: !all.length ? own : list.length < 46 ? list : `${all[0]}, and ${all.length - 1} more` };
}
