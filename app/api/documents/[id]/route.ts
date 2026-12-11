import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await req.json()

    const updated = await prisma.document.update({
      where: { id: Number(id) },
      data: {
        status: body.status ?? 'SIGNED',
        note: body.note,
        signedBy: body.signedBy ?? 'นายสมชาย รักราชการ',
        signedAt: new Date(),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: 'ไม่สามารถอัปเดตสถานะหนังสือได้' }, { status: 500 })
  }
}
