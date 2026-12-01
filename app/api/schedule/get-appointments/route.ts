import { type NextRequest, NextResponse } from "next/server";

import { getBlockedTimesSchema } from "../_schemas/get-blocked-times-schema";
import { getBlockedTimesUseCase } from "../_use-cases/get-blocked-times-use-case";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const parsed = getBlockedTimesSchema.safeParse({
    userId: searchParams.get("userId"),
    date: searchParams.get("date"),
    serviceId: searchParams.get("serviceId"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Informe uma clínica, uma data e um serviço válidos." }, { status: 400 });
  }

  try {
    const result = await getBlockedTimesUseCase(parsed.data);
    if (!result) {
      return NextResponse.json({ error: "Clínica ou serviço indisponível." }, { status: 404 });
    }

    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Falha ao consultar horários bloqueados:", error);
    return NextResponse.json({ error: "Não foi possível consultar os horários." }, { status: 500 });
  }
}
