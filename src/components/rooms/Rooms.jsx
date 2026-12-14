import { useEffect } from "react";

import Card from "./Card";

export default function Rooms({
    rooms,
    reservations,
    loadData,
    selectedRoom,
    setSelectedRoom,
    reservationDateTime,
}) {
    useEffect(() => {
        loadData();
    }, []);

    return (
        <div className="flex flex-wrap gap-6 p-6">
            {rooms.map((room) => {
                const roomReservations = reservations.filter(
                    (reservation) => reservation.room_id === room.id,
                );

                return (
                    <Card
                        selectedRoom={selectedRoom}
                        setSelectedRoom={setSelectedRoom}
                        key={room.id}
                        room={room}
                        reservations={roomReservations}
                        startTime={reservationDateTime.startTime}
                        endTime={reservationDateTime.endTime}
                        selectedDate={reservationDateTime.selectedDate}
                    />
                );
            })}
        </div>
    );
}
