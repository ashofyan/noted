import { Monitor, Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';

type Theme = 'system' | 'light' | 'dark';

function getTheme(): Theme {
    const theme = document.documentElement.dataset.theme;
    return theme === 'light' || theme === 'dark' ? theme : 'system';
}

function subscribe(onChange: () => void) {
    document.addEventListener('noted:theme-change', onChange);
    return () => document.removeEventListener('noted:theme-change', onChange);
}

function setTheme(theme: Theme) {
    document.documentElement.dataset.theme = theme;
    document.dispatchEvent(new Event('noted:theme-change'));

    try {
        localStorage.setItem('noted.theme', theme);
    } catch {
        // The selected theme stays active for the current page when storage is unavailable.
    }
}

const themes = {
    system: { icon: Monitor, label: 'Sistem', next: 'dark' },
    dark: { icon: Moon, label: 'Gelap', next: 'light' },
    light: { icon: Sun, label: 'Terang', next: 'system' },
} as const;

export function ThemeToggle() {
    const theme = useSyncExternalStore(subscribe, getTheme);
    const { icon: Icon, label, next } = themes[theme];
    const description = `Tema tampilan: ${label}. Ganti ke ${themes[next].label}.`;

    return (
        <button
            type="button"
            onClick={() => setTheme(next)}
            aria-label={description}
            title={description}
            className="grid size-11 shrink-0 place-items-center rounded-md text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-neutral-500 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
            <Icon size={18} aria-hidden="true" />
        </button>
    );
}
