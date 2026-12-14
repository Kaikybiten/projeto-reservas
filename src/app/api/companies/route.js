import prisma from "../../../lib/prisma";
import { validateFields, hasCorruptedBody } from "../../../utils/routesUtils";

function formatCompany(company) {
    return {
        id: company.id,
        name: company.name,
        minutes_balance: company.minutesBalance,
        active: company.active,
        email: company.email,
        phone: company.phone,
        cnpj: company.cnpj,
        floor: company.floor,
        unit_number: company.unitNumber,
    };
}

// POST /api/companies
export async function POST(request) {
    try {
        const body = await request.json();

        const requiredFields = {
            name: body.name,
            minutes_balance: body.minutes_balance,
            email: body.email,
            phone: body.phone,
            cnpj: body.cnpj,
            floor: body.floor,
            unit_number: body.unit_number,
        };

        const missingFields = validateFields(requiredFields);

        if (missingFields.length) {
            return Response.json(
                {
                    message: `Dados obrigatórios não informados.\n${missingFields.join(", ")}`,
                },
                { status: 400 },
            );
        }

        const corruptedField = hasCorruptedBody(body);

        if (corruptedField) {
            return Response.json(
                {
                    message: `Problema de codificação no campo '${corruptedField}'. Envie os dados em UTF-8.`,
                },
                { status: 400 },
            );
        }

        const company = await prisma.company.create({
            data: {
                name: body.name,
                minutesBalance: body.minutes_balance,
                active: body.active ?? true,
                email: body.email,
                phone: body.phone,
                cnpj: body.cnpj,
                floor: body.floor,
                unitNumber: body.unit_number,
            },
        });

        return Response.json(
            {
                message: "Empresa criada com êxito.",
                company: formatCompany(company),
            },
            { status: 201 },
        );
    } catch (erro) {
        console.log(erro);

        return Response.json(
            { message: `Erro ao registrar empresa: ${erro}` },
            { status: 500 },
        );
    }
}

// GET /api/companies
export async function GET() {
    try {
        const companies = await prisma.company.findMany();

        return Response.json(companies.map(formatCompany), { status: 200 });
    } catch (erro) {
        console.error(erro);

        return Response.json(
            { message: `Erro ao buscar empresas: ${erro}.` },
            { status: 500 },
        );
    }
}
