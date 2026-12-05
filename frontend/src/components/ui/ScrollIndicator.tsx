
import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScrollIndicatorProps {
    scrollRef: React.RefObject<HTMLElement>;
    className?: string;
}

export function ScrollIndicator({ scrollRef, className = '' }: ScrollIndicatorProps) {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const element = scrollRef.current;
        if (!element) return;

        const checkScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = element;
            // Show if there is more content to scroll AND we are not at the bottom (with small buffer)
            const isScrollable = scrollHeight > clientHeight;
            const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 10;

            setShow(isScrollable && !isAtBottom);
        };

        // Initial check
        checkScroll();

        // Add listeners
        element.addEventListener('scroll', checkScroll);
        window.addEventListener('resize', checkScroll);

        // Observer for content changes
        const observer = new MutationObserver(checkScroll);
        observer.observe(element, { childList: true, subtree: true });

        return () => {
            element.removeEventListener('scroll', checkScroll);
            window.removeEventListener('resize', checkScroll);
            observer.disconnect();
        };
    }, [scrollRef]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none ${className}`}
                >
                    <div className="bg-primary/20 backdrop-blur-md border border-primary/30 rounded-full p-1.5 shadow-lg">
                        <ChevronDown className="w-4 h-4 text-primary" />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

