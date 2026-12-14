import prisma from "../../../../lib/prisma";
import { hasCorruptedBody } from "../../../../utils/routesUtils";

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

// GET /api/companies/:id
export async function GET(request, { params }) {
    const { id } = await params;

    try {
        const company = await prisma.company.findUnique({
            where: { id },
        });

        if (!company) {
            return Response.json(
                {
                    message: "Não foi possivel localizar a empresa solicitada.",
                },
                { status: 404 },
            );
        }

        return Response.json(formatCompany(company), { status: 200 });
    } catch (erro) {
        console.log(erro);

        return Response.json(
            { message: `Erro ao buscar empresa: ${erro}.` },
            { status: 500 },
        );
    }
}

// PUT /api/companies/:id
export async function PUT(request, { params }) {
    const { id } = await params;

    try {
        const body = await request.json();

        const corruptedField = hasCorruptedBody(body);

        if (corruptedField) {
            return Response.json(
                {
                    message: `Problema de codificação no campo '${corruptedField}'. Envie os dados em UTF-8.`,
                },
                { status: 400 },
            );
        }

        const oldCompany = await prisma.company.findUnique({
            where: { id },
        });

        if (!oldCompany) {
            return Response.json(
                { message: "Empresa solicitada não foi localizada." },
                { status: 404 },
            );
        }

        const updatedCompany = await prisma.company.update({
            where: { id },
            data: {
                name: body.name ?? oldCompany.name,
                minutesBalance:
                    body.minutes_balance ?? oldCompany.minutesBalance,
                active: body.active ?? oldCompany.active,
                email: body.email ?? oldCompany.email,
                phone: body.phone ?? oldCompany.phone,
                cnpj: body.cnpj ?? oldCompany.cnpj,
                floor: body.floor ?? oldCompany.floor,
                unitNumber: body.unit_number ?? oldCompany.unitNumber,
            },
        });

        return Response.json(
            {
                message: "Registro da empresa atualizado com êxito.",
                company: formatCompany(updatedCompany),
            },
            { status: 200 },
        );
    } catch (erro) {
        console.log(erro);

        return Response.json(
            { message: `Erro ao atualizar registro solicitado: ${erro}.` },
            { status: 500 },
        );
    }
}
