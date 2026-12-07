import { useEffect, useRef } from 'react';

const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";

const Letter = ({ char, delay, isPermanent, className = '' }) => {
    const spanRef = useRef(null);
    const originalChar = char;

    useEffect(() => {
        const el = spanRef.current;
        if (!el) return;
        if (originalChar === ' ' || originalChar === '\n') return;

        let isCancelled = false;
        let shuffleInterval;
        let permanentTimeout;

        // Start with empty/random char
        el.innerText = chars[Math.floor(Math.random() * chars.length)];
        
        // 1. Initial Scramble sequence
        let initialTimeout = setTimeout(() => {
            if (isCancelled) return;
            let flips = 0;
            const maxFlips = 12; // number of random characters to cycle through
            shuffleInterval = setInterval(() => {
                if (isCancelled) return;
                el.innerText = chars[Math.floor(Math.random() * chars.length)];
                flips++;
                if (flips >= maxFlips) {
                    clearInterval(shuffleInterval);
                    el.innerText = originalChar;
                    if (isPermanent) startPermanentShuffle();
                }
            }, 40); // very fast interval, absolutely smooth because it's vanilla JS
        }, delay);

        // 2. Permanent Random Cubic Shuffle
        const startPermanentShuffle = () => {
            const scheduleNext = () => {
                if (isCancelled) return;
                // Randomly trigger between 8 to 25 seconds for each letter independently
                const nextTime = Math.random() * 17000 + 8000; 
                permanentTimeout = setTimeout(() => {
                    if (isCancelled) return;
                    
                    // Apply a physical 3D cubic flip via CSS
                    el.style.transition = 'transform 0.6s cubic-bezier(0.68, -0.55, 0.26, 1.55)';
                    el.style.transform = 'rotateX(360deg)';
                    
                    let flips = 0;
                    const maxFlips = 10;
                    const flipInterval = setInterval(() => {
                        if (isCancelled) return clearInterval(flipInterval);
                        el.innerText = chars[Math.floor(Math.random() * chars.length)];
                        flips++;
                        if (flips >= maxFlips) {
                            clearInterval(flipInterval);
                            el.innerText = originalChar;
                            
                            // Reset transform instantly after animation completes so it can flip again later
                            setTimeout(() => {
                                if (isCancelled) return;
                                el.style.transition = 'none';
                                el.style.transform = 'rotateX(0deg)';
                                scheduleNext();
                            }, 600);
                        }
                    }, 50);

                }, nextTime);
            };
            scheduleNext();
        };

        return () => {
            isCancelled = true;
            clearTimeout(initialTimeout);
            clearInterval(shuffleInterval);
            clearTimeout(permanentTimeout);
        };
    }, [delay, isPermanent, originalChar]);

    if (originalChar === '\n') return <br />;
    if (originalChar === ' ') return <span className="inline-block w-[0.25em]">&nbsp;</span>;

    return (
        <span 
            ref={spanRef} 
            className={`inline-block origin-center will-change-transform ${className}`} 
            style={{ 
                transformStyle: 'preserve-3d'
            }}
        >
            {originalChar}
        </span>
    );
};

export default function DecryptedText({
  text,
  className = '',
  parentClassName = '',
  delay = 0,
}) {
  return (
    <span className={`inline-block ${parentClassName}`}>
        {text.split('').map((char, i) => (
            <Letter 
                key={i} 
                char={char} 
                delay={delay + i * 40} // Staggered initial reveal 
                isPermanent={true} 
                className={className}
            />
        ))}
    </span>
  );
}
