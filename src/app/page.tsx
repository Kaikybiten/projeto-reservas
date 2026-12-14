"use client";

import { useEffect, useState } from "react";

import Header from "../components/layout/Header";
import Main from "../components/Main";

import { getUser } from "../services/users";

type CompanyUserData = {
    username: string;
    role: string;
    company_id: string;
    company_name: string;
    minutes_balance: number;
    phone: string | null;
};

export default function Home() {
    const [companyUserData, setCompanyUserData] =
        useState<CompanyUserData | null>(null);

    useEffect(() => {
        async function loadUser() {
            const user = await getUser(
                "usuario@teste.com",
                "00000000-0000-0000-0000-000000000001",
                "000000000000000000000001",
            );

            setCompanyUserData(user);
        }

        loadUser();
    }, []);

    return (
        <>
            {companyUserData && (
                <Header
                    companyName={companyUserData.company_name}
                    minutesBalance={companyUserData.minutes_balance}
                />
            )}

            <Main companyUserData={companyUserData} />
        </>
    );
}
