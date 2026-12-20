interface ProgressCircleProps {
    pct: number;
    size?: number;
    strokeWidth?: number;
}

export function ProgressCircle({
    pct,
    size = 14,
    strokeWidth = 2,
}: ProgressCircleProps) {
    const clamped = Math.max(0, Math.min(100, pct));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - clamped / 100);

    return (
        <svg
            className="progress-circle"
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            aria-hidden="true"
        >
            <circle
                className="progress-circle-track"
                cx={size / 2}
                cy={size / 2}
                r={radius}
                strokeWidth={strokeWidth}
            />
            <circle
                className="progress-circle-fill"
                cx={size / 2}
                cy={size / 2}
                r={radius}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={offset}
            />
        </svg>
    );
}
