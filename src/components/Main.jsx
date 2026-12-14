"use client";

import Rooms from "./rooms/Rooms";
import Modal from "./Modal";
import SubmitButton from "../components/SubmitButton";

import { useState } from "react";
import dynamic from "next/dynamic";

import { getRooms } from "../services/rooms";
import { getReservations, postReservation } from "../services/reservations";

const Calendar = dynamic(() => import("./calendar/Calendar"), {
    ssr: false,
});

export default function Main({ companyUserData }) {
    const [startTime, setStartTime] = useState(null);
    const [endTime, setEndTime] = useState(null);

    const [selectedDate, setSelectedDate] = useState(null);

    const [selectedRoom, setSelectedRoom] = useState(null);

    const [rooms, setRooms] = useState([]);
    const [reservations, setReservations] = useState([]);

    const [statusSubmit, setStatusSubmit] = useState("idle");
    const [isModalOpen, setIsModalOpen] = useState(false);

    async function loadData() {
        const roomsData = await getRooms();
        const reservationsData = await getReservations();

        setRooms(roomsData);
        setReservations(reservationsData);
    }

    async function completeReservation(body) {
        try {
            const response = await postReservation(body);

            if (!response.reservation) {
                throw new Error("Não foi possível realizar a reserva.");
            }

            setIsModalOpen(false);
            setStatusSubmit("success");

            await loadData();

            setTimeout(() => {
                setStatusSubmit("idle");
            }, 1200);
        } catch (error) {
            alert(error.message);

            setStatusSubmit("error");

            setTimeout(() => {
                setStatusSubmit("idle");
            }, 1200);
        }
    }

    const reservationDateTime = {
        selectedDate,
        startTime,
        endTime,
    };

    return (
        <main>
            <Calendar
                setSelectedDate={setSelectedDate}
                setEndTime={setEndTime}
                setStartTime={setStartTime}
                reservationDateTime={reservationDateTime}
            />

            <Rooms
                rooms={rooms}
                reservations={reservations}
                loadData={loadData}
                selectedRoom={selectedRoom}
                setSelectedRoom={setSelectedRoom}
                reservationDateTime={reservationDateTime}
            />

            <SubmitButton
                confirm={async () => {
                    setStatusSubmit("loading");
                    setIsModalOpen(true);
                }}
                statusSubmit={statusSubmit}
            />

            {isModalOpen && selectedRoom && companyUserData && (
                <Modal
                    reservation={{
                        room_id: selectedRoom.id,
                        reservation_date: reservationDateTime.selectedDate,
                        start_time: reservationDateTime.startTime,
                        end_time: reservationDateTime.endTime,
                    }}
                    room={selectedRoom}
                    company={companyUserData}
                    onConfirm={completeReservation}
                    onCancel={() => {
                        setStatusSubmit("idle");
                        setIsModalOpen(false);
                    }}
                />
            )}
        </main>
    );
}
