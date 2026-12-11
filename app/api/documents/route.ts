import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const documents = await prisma.document.findMany({
      orderBy: { id: 'desc' },
    })

    const pendingCount = documents.filter((d) => d.status === 'PENDING').length
    const urgentPendingCount = documents.filter(
      (d) => d.status === 'PENDING' && (d.urgency === 'ด่วนที่สุด' || d.urgency === 'ด่วนมาก')
    ).length
    const signedCount = documents.filter((d) => d.status === 'SIGNED').length
    const outboundCount = documents.filter((d) => d.docType === 'OUTBOUND').length

    return NextResponse.json({
      documents,
      stats: {
        pendingCount,
        urgentPendingCount,
        inboundToday: 18,
        signedCount: 138 + signedCount,
        outboundCount: 89 + outboundCount,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: 'ไม่สามารถดึงข้อมูลหนังสือได้' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { docNumber, receiveNumber, title, content, senderOrg, urgency, docType } = body

    if (!docNumber || !title || !senderOrg) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' }, { status: 400 })
    }

    const now = new Date()
    const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
    const receivedDate = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543}`

    const newDoc = await prisma.document.create({
      data: {
        docNumber,
        receiveNumber: receiveNumber || `${Math.floor(1050 + Math.random() * 900)}/2569`,
        title,
        content: content || '-',
        senderOrg,
        urgency: urgency || 'ปกติ',
        docType: docType || 'OUTBOUND',
        status: 'PENDING',
        receivedDate,
      },
    })

    return NextResponse.json(newDoc, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'ไม่สามารถบันทึกหนังสือใหม่ได้' }, { status: 500 })
  }
}
