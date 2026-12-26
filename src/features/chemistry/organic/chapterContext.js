import { createContext, useContext } from 'react';

/** The chapter on screen, so a molecule can be placed by its id alone. */
export const OrganicChapter = createContext(null);
export const useChapter = () => useContext(OrganicChapter);
