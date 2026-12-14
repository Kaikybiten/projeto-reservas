import prisma from "../../../lib/prisma";
import { validateFields, hasCorruptedBody } from "../../../utils/routesUtils";

// POST /api/users
export async function POST(request) {
    try {
        const { company_id, email, role } = await request.json();

        const requiredFields = {
            company_id,
            email,
            role,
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

        const corruptedField = hasCorruptedBody(requiredFields);

        if (corruptedField) {
            return Response.json(
                {
                    message: `Problema de codificação no campo '${corruptedField}'. Envie os dados em UTF-8.`,
                },
                { status: 400 },
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                companyId_email: {
                    companyId: company_id,
                    email,
                },
            },
        });

        if (existingUser) {
            return Response.json(
                {
                    message:
                        "Já existe um usuário cadastrado com este e-mail na empresa informada.",
                },
                { status: 409 },
            );
        }

        const user = await prisma.user.create({
            data: {
                companyId: company_id,
                email,
                status: "invited",
                role,
                name: email,
            },
            select: {
                id: true,
                status: true,
            },
        });

        return Response.json(user, { status: 201 });
    } catch (erro) {
        console.log(erro);

        return Response.json(
            { message: "Não foi possível criar um novo usuário." },
            { status: 500 },
        );
    }
}
