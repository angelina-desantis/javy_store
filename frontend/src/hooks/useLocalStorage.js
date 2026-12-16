import { useState, useEffect, useCallback } from "react";

/* Write a value to localStorage, removing the key when the value is null */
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
        // Keep localStorage in sync with the state (null removes the key)
        persist(key, value);
    }, [value, key]);

    // Save to localStorage right away as well, so a full page navigation
    // straight after setting a value (e.g. login -> admin.html) still sees it.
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