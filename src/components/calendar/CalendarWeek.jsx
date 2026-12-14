export default function CalendarWeek() {
    const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

    return (
        <div className="grid grid-cols-7">
            {weekDays.map((dayWeek) => (
                <span className="text-center" key={dayWeek}>
                    {dayWeek}
                </span>
            ))}
        </div>
    );
}
