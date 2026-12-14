import { useEffect, useState } from "react";
import Day from "./Day";
import CalendarWeek from "./CalendarWeek";
import CalendarControls from "./CalendarControls";
import TimeSelector from "./Time";

export default function Calendar({
    setSelectedDate,
    setEndTime,
    setStartTime,
    reservationDateTime,
}) {
    const [date, setDate] = useState(() => new Date());
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    useEffect(() => {
        if (!reservationDateTime.selectedDate) {
            setEndTime(null);
            setStartTime(null);
        }
    }, [reservationDateTime.selectedDate, setEndTime, setStartTime]);

    const month = date.getMonth();
    const year = date.getFullYear();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const days = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(<div key={`empty-${i}`}></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateButton = new Date(year, month, day);

        const isSelected =
            reservationDateTime?.selectedDate?.getTime() ===
            dateButton.getTime();

        const isPast = dateButton < today;

        days.push(
            <Day
                key={day}
                numberDay={day}
                setDate={() => {
                    if (isSelected) {
                        setSelectedDate(null);
                    } else {
                        setSelectedDate(dateButton);
                    }
                }}
                isSelected={isSelected}
                isPast={isPast}
            />,
        );
    }

    return (
        <section className="w-full max-w-4xl mx-auto">
            <div
                aria-label="Calendário"
                className="w-full max-w-md mx-auto bg-[#F7F8F4] rounded-2xl p-4 shadow-sm"
            >
                <CalendarControls date={date} setDate={setDate} today={today} />

                <CalendarWeek />

                <div className="grid grid-cols-7 gap-px">{days}</div>
            </div>

            <div
                className={`
                    grid transition-[grid-template-rows,opacity] duration-300 ease-in-out
                    ${
                        reservationDateTime.selectedDate
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                    }
                `}
            >
                <div className="overflow-hidden">
                    <TimeSelector
                        setEndTime={setEndTime}
                        setStartTime={setStartTime}
                        reservationDateTime={reservationDateTime}
                    />
                </div>
            </div>
        </section>
    );
}
