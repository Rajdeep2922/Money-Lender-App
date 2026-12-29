import { useEffect } from 'react';

const THEME_STORAGE_KEY = 'money-lender-theme';

export const useTheme = () => {
    useEffect(() => {
        document.documentElement.classList.remove('dark');
        try {
            localStorage.removeItem(THEME_STORAGE_KEY);
        } catch {
            // ignore
        }
    }, []);

    return {
        theme: 'light',
        setTheme: () => {},
    };
};

export default useTheme;
