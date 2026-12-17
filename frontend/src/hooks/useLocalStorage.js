import { useState, useEffect, useCallback } from "react";

/* Save to localStorage, remove if null */
function persist(key, value) {
    if (value === null) {
        localStorage.removeItem(key);
    }
    else {
        localStorage.setItem(key, JSON.stringify(value));
    }
}

export function useLocalStorage(key, initialValue = null) {
    // Initialize state from localStorage (with error handling)
    const [value, setValue] = useState(() => {
        try {
            const item = localStorage.getItem(key);

            // If nothing stored, use the initial value
            if (item === null) {
                return initialValue;
            }

            // Attempt to parse stored JSON
            return JSON.parse(item);
        }
        catch {
            // If parsing fails, fall back to initial value
            return initialValue;
        }
    });
     useEffect(() => {
        //Keep localStorage up to date
        persist(key, value);
    }, [value, key]);

    //Save right away so it's there if the page changes
    const setStoredValue = useCallback((next) => {
        if (typeof next === "function") {
            setValue((prev) => {
                const resolved = next(prev);
                persist(key, resolved);
                return resolved;
            });
        }
        else {
            persist(key, next);
            setValue(next);
        }
    }, [key]);

    // Return state and setter (same API as useState)
    return [value, setStoredValue];
}