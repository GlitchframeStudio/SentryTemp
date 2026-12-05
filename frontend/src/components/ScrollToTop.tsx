import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToTop() {
    const { pathname } = useLocation();

    useEffect(() => {
        // Scroll the main content area (due to overflow-auto on main)
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.scrollTo(0, 0);
        }
        // Fallback for window scroll
        window.scrollTo(0, 0);
    }, [pathname]);

    return null;
}

