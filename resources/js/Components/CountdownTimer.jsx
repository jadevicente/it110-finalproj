import { useState, useEffect } from 'react';

export default function CountdownTimer({ targetDate }) {
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    function calculateTimeLeft() {
        const difference = +new Date(targetDate) - +new Date();
        
        if (difference > 0) {
            return {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [targetDate]);

    const isLaunched = timeLeft.days === 0 && timeLeft.hours === 0 && 
                       timeLeft.minutes === 0 && timeLeft.seconds === 0;

    if (isLaunched) {
        return (
            <div className="text-center">
                <span className="text-2xl font-bold text-green-400">LAUNCHED! 🚀</span>
            </div>
        );
    }

    return (
        <div className="flex gap-3 sm:gap-4 justify-center flex-wrap">
            <TimeUnit value={timeLeft.days} label="Days" />
            <TimeUnit value={timeLeft.hours} label="Hours" />
            <TimeUnit value={timeLeft.minutes} label="Minutes" />
            <TimeUnit value={timeLeft.seconds} label="Seconds" />
        </div>
    );
}

function TimeUnit({ value, label }) {
    return (
        <div className="flex flex-col items-center animate-fade-in-up">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-3 sm:p-4 min-w-[60px] sm:min-w-[80px] hover:bg-white/15 hover:border-blue-500/50 transition-all duration-300 hover:scale-105">
                <span className="text-2xl sm:text-4xl font-bold text-white tabular-nums">
                    {String(value).padStart(2, '0')}
                </span>
            </div>
            <span className="text-xs sm:text-sm text-gray-400 mt-2">{label}</span>
        </div>
    );
}