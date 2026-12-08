<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#fafafa" />
        <title>Noted</title>
        <script>
            (() => {
                const root = document.documentElement;
                const themeColor = document.querySelector('meta[name="theme-color"]');
                const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
                const storageKey = 'noted.theme';

                function applyTheme() {
                    const theme = root.dataset.theme;
                    const dark = theme === 'dark' || (theme === 'system' && systemTheme.matches);
                    root.classList.toggle('dark', dark);
                    themeColor.content = dark ? '#0a0a0a' : '#fafafa';
                }

                function restoreTheme(value) {
                    root.dataset.theme = value === 'light' || value === 'dark' ? value : 'system';
                }

                try {
                    restoreTheme(localStorage.getItem(storageKey));
                } catch {
                    restoreTheme(null);
                }

                applyTheme();
                document.addEventListener('noted:theme-change', applyTheme);
                systemTheme.addEventListener('change', applyTheme);
                window.addEventListener('storage', (event) => {
                    if (event.key === storageKey || event.key === null) {
                        restoreTheme(event.newValue);
                        document.dispatchEvent(new Event('noted:theme-change'));
                    }
                });
            })();
        </script>
        @viteReactRefresh
        @vite('resources/js/inertia.tsx')
        @inertiaHead
    </head>
    <body>
        @inertia
    </body>
</html>
