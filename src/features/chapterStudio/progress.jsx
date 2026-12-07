// Student profile + checklist progress, persisted per device.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { chapter, findPlan, planItems } from './data';

const STORAGE_KEY = 'lumina.ch02.studio.v1';
const POS_KEY = 'lumina.ch02.studio.pos';

function read(key, fallback) {
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}
function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
    const [state, setState] = useState(() => read(STORAGE_KEY, { profile: null, done: {}, graduated: [] }));

    useEffect(() => { write(STORAGE_KEY, state); }, [state]);

    const plan = state.profile ? findPlan(state.profile.days, state.profile.tier) : null;
    const items = useMemo(() => planItems(plan), [plan]);

    const isDone = useCallback((key) => !!state.done[key], [state.done]);
    const setDone = useCallback((key, value = true) => {
        setState((s) => ({ ...s, done: { ...s.done, [key]: value || undefined } }));
    }, []);
    const toggleDone = useCallback((key) => {
        setState((s) => ({ ...s, done: { ...s.done, [key]: s.done[key] ? undefined : true } }));
    }, []);

    const setProfile = useCallback((profile) => setState((s) => ({ ...s, profile })), []);

    const counted = items.all.filter((i) => i.available);
    const doneCount = counted.filter((i) => state.done[i.key]).length;
    const complete = counted.length > 0 && doneCount === counted.length;

    const levelUp = useCallback(() => {
        setState((s) => {
            if (!s.profile) return s;
            const nextTier = Math.min(3, s.profile.tier + 1);
            return { ...s, graduated: [...new Set([...(s.graduated || []), plan?.plan_id])], profile: { ...s.profile, tier: nextTier } };
        });
    }, [plan]);

    const nextUp = items.all.find((i) => i.available && !state.done[i.key]) || null;

    const value = {
        profile: state.profile,
        plan,
        items,
        isDone,
        setDone,
        toggleDone,
        setProfile,
        levelUp,
        doneCount,
        totalCount: counted.length,
        complete,
        nextUp,
        graduated: state.graduated || [],
        // Highest note level the student has unlocked (their current tier).
        unlockedLevel: state.profile ? Math.max(state.profile.tier, (plan?.assigned_note_levels || []).length) : 3,
    };
    return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
    return useContext(ProgressContext);
}

// Remembers which card a reader was on, so following a link and coming back
// lands you exactly where you left off.
export function useCardPosition(key) {
    const [index, setIndex] = useState(() => {
        try { return (JSON.parse(sessionStorage.getItem(POS_KEY) || '{}')[key]) || 0; } catch { return 0; }
    });
    useEffect(() => {
        try {
            const all = JSON.parse(sessionStorage.getItem(POS_KEY) || '{}');
            all[key] = index;
            sessionStorage.setItem(POS_KEY, JSON.stringify(all));
        } catch { /* ignore */ }
    }, [key, index]);
    return [index, setIndex];
}

export { chapter };
