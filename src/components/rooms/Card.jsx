import Image from "next/image";
import { getImage } from "../../services/rooms";
import {
    expandCard,
    hasConflict,
    selectedDateString,
    hasAvailableTime,
} from "../../utils/cardUtils";

import { TIMES } from "../../utils/constants";

import { useRef, useEffect, useState } from "react";

export default function Card({
    selectedRoom,
    setSelectedRoom,
    room,
    reservations,
    selectedDate,
    startTime,
    endTime,
}) {
    const cardRef = useRef(null);

    const minHeight = "462px";
    const [maxHeight, setMaxHeight] = useState(minHeight);

    // Filtra as reservas da data selecionada
    const reservationsOfDay = selectedDate
        ? reservations.filter(
              (reservation) =>
                  reservation.reservation_date.split("T")[0] ===
                  selectedDateString(selectedDate),
          )
        : [];

    // Calcula se a sala está indisponível
    const isUnavailable = (() => {
        if (!selectedDate) return true;

        // Nenhum horário selecionado
        if (!startTime && !endTime) {
            const hasAvailable = TIMES.some((time, index) => {
                const nextTime = TIMES[index + 1];

                if (!nextTime) return false;

                return !hasConflict(reservationsOfDay, time, nextTime);
            });

            return !hasAvailable;
        }

        // Apenas horário inicial ou final
        if ((startTime && !endTime) || (!startTime && endTime)) {
            return !hasAvailableTime(
                reservationsOfDay,
                startTime,
                endTime,
                selectedDate,
            );
        }

        // Horário inicial e final selecionados
        return hasConflict(reservationsOfDay, startTime, endTime);
    })();

    // Desmarca a sala caso ela fique indisponível
    useEffect(() => {
        if (isUnavailable && selectedRoom?.id === room.id) {
            setSelectedRoom(null);
        }
    }, [isUnavailable, selectedRoom, room.id, setSelectedRoom]);

    const isSelected = selectedRoom?.id === room.id;

    return (
        <article
            ref={cardRef}
            onMouseEnter={() => expandCard(cardRef, setMaxHeight)}
            onMouseLeave={() => setMaxHeight(minHeight)}
            onClick={() => {
                if (isUnavailable) return;

                if (isSelected) {
                    setSelectedRoom(null);
                } else {
                    setSelectedRoom(room);
                }
            }}
            style={{ maxHeight }}
            className={`
                w-62.5
                bg-white
                rounded-2xl
                shadow-[0_0_15px_rgba(0,0,0,0.15)]
                overflow-hidden

                transition-[max-height,box-shadow,filter,opacity,transform]
                duration-500
                ease-in-out

                ${
                    isUnavailable
                        ? "grayscale opacity-40 cursor-not-allowed"
                        : "hover:shadow-2xl cursor-pointer"
                }

                ${
                    isSelected
                        ? `
                        -translate-y-3
                        ring-1
                        ring-[#89967D]/40
                        shadow-[0_20px_10px_rgba(137,150,125,0.35)]
                    `
                        : ""
                }
            `}
        >
            <Image
                className="w-62.5 h-62.5 object-cover"
                src={getImage(room)}
                alt={room.name}
                width={250}
                height={250}
            />

            <div className="grid grid-cols-2 gap-3 p-4">
                <div>
                    <p className="text-xs text-gray-500">Sala</p>

                    <p className="font-bold text-gray-800">{room.name}</p>
                </div>

                <div className="text-right">
                    <p className="text-xs text-gray-500">Capacidade</p>

                    <p className="font-semibold text-gray-800">
                        {room.seats} pessoas
                    </p>
                </div>

                <div className="col-span-2">
                    <p className="text-xs text-gray-500 mb-2">Comodidades</p>

                    <div className="flex flex-wrap gap-1">
                        {room.amenities.map((amenity) => (
                            <span
                                key={amenity}
                                className="
                                    whitespace-nowrap
                                    bg-gray-200
                                    rounded-[10px]
                                    px-3
                                    py-1
                                    text-sm
                                    text-gray-700
                                "
                            >
                                {amenity}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </article>
    );
}
