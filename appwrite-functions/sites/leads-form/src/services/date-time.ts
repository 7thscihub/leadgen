
export function getDates(date: Date = new Date()): string {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const dateParts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const part = (type: Intl.DateTimeFormatPartTypes) =>
        dateParts.find((item) => item.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}`;
};



export function getTimes(now: Date = new Date()) {
    const applyCurfew = (targetMs: number) => {
        const candidate = new Date(targetMs);
        const hour = candidate.getHours();
        const minute = candidate.getMinutes();
        const second = candidate.getSeconds();
        const isPast9PM = hour > 21 || (hour === 21 && (minute > 0 || second > 0));

        // If this offset lands past 9:00 PM, roll it over to 9:00 AM the following day
        if (isPast9PM) {
            const nextDay9AM = new Date(candidate);
            nextDay9AM.setDate(nextDay9AM.getDate() + 1);
            nextDay9AM.setHours(9, 0, 0, 0);
            return nextDay9AM;
        }

        return candidate;
    };

    const offsetsMs = [
        2 * 60 * 1000,          // +2 minutes
        3 * 60 * 60 * 1000,     // +3 hours
        8 * 60 * 60 * 1000,     // +8 hours
    ];

    return offsetsMs.map((offset) => applyCurfew(now.getTime() + offset).getTime());
};

