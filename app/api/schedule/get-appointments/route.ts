//Backend /api/schedule/get-appointments

import { NextRequest, NextResponse } from "next/server";

// Buscar, buscar se tem agendamentos (appoiments) em uma daa especifica da clinica

// quais horarios estão reservados

// calculo de horarios ex: o atendimento "x" demora em media 1 hora para ser concluido logo se esse atendimento for agendado para as 08:00 o horario das 08:30 tem que estar indisponivel,
// ou se o atendimento y demora 3 horas para a sua conclusão e ele marcou para o horario das 13, nos só temos horario disponivel as 16

export async function GET(request: NextRequest) {
  return NextResponse.json({

  })
}
