import React from 'react';
import { Help } from '../../guided/Answers';
import { Prose } from '../ChemBits';
import { stripNames, tidyName } from '../chemNames';
import { splitNamed } from '../chemText';
import { named } from '../chemOrganic';
import physical from './physical';
import inorganic from './inorganic';
import organic from './organic';

/** Each set belongs to one chapter: another chapter's "Water …" line is about something else. */
const ALL = { solutions: physical, 'd-and-f-block': inorganic, haloalkanes: organic };

/**
 * Warm-up lines as cards, each with its moving picture, which is found by the opening words of the line.
 * One picture ("instead") holds every word of its line, so the line itself stays folded.
 */
export function stripCards(lines, data, pictureOnly = false) {
  const names = pictureOnly ? [] : stripNames(data);
  return lines.map((raw, i) => {
    const { name, text } = (data.branch === 'organic' ? named : splitNamed)(raw);
    const [, Picture, instead] = (ALL[data.chapterId] || []).find(([test]) => test.test(raw)) || [];
    const words = <Prose text={text} className="gd-read" />;
    return {
      key: raw,
      name: names[i] || (name && tidyName(name)),
      ...(Picture && { fig: () => <Picture /> }),
      parts: [{ key: 'line', node: instead ? <><p className="gd-read">Say each one aloud, then tap to check it.</p><Help ask="Read the whole list">{words}</Help></> : words }],
    };
  });
}
