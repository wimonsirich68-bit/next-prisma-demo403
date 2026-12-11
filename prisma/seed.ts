import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const count = await prisma.document.count()
  if (count > 0) {
    console.log('มีข้อมูลในฐานข้อมูลอยู่แล้ว ข้ามการ seed')
    return
  }

  await prisma.document.createMany({
    data: [
      {
        docNumber: 'อด 0017.2/ว 418',
        receiveNumber: '1045/2569',
        title: 'ขออนุมัติแผนปฏิบัติการดิจิทัลและระบบสารบรรณอิเล็กทรอนิกส์ ประจำปีงบประมาณ พ.ศ. 2570',
        content: 'ตามที่กลุ่มงานยุทธศาสตร์และข้อมูลฯ ได้จัดทำแผนปฏิบัติการดิจิทัลเพื่อยกระดับระบบงานสารบรรณอิเล็กทรอนิกส์ (e-Saraban) จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติแผนงานดังกล่าว',
        senderOrg: 'กลุ่มงานยุทธศาสตร์และข้อมูลฯ',
        urgency: 'ด่วนที่สุด',
        docType: 'INBOUND',
        status: 'PENDING',
        receivedDate: '11 ธ.ค. 2569',
      },
      {
        docNumber: 'มท 0211.3/18920',
        receiveNumber: '1044/2569',
        title: 'แจ้งจัดสรรงบประมาณรายจ่ายประจำปี งบดำเนินงาน โครงการพัฒนาศักยภาพบุคลากรภาครัฐ',
        content: 'สำนักงานปลัดกระทรวงมหาดไทย ขอแจ้งการจัดสรรงบประมาณรายจ่ายประจำปี งบดำเนินงาน เพื่อใช้ในการฝึกอบรมบุคลากรด้านดิจิทัล',
        senderOrg: 'สำนักงานปลัดกระทรวงมหาดไทย',
        urgency: 'ด่วนมาก',
        docType: 'INBOUND',
        status: 'PENDING',
        receivedDate: '11 ธ.ค. 2569',
      },
      {
        docNumber: 'อด 0023.4/912',
        receiveNumber: '1042/2569',
        title: 'ขอเชิญเข้าร่วมประชุมคณะกรรมการขับเคลื่อนแผนพัฒนาจังหวัด ครั้งที่ 12/2569',
        content: 'ขอเชิญผู้อำนวยการกองยุทธศาสตร์ฯ เข้าร่วมประชุมในวันจันทร์ที่ 14 ธันวาคม 2569 เวลา 09.30 น. ณ ห้องประชุมศาลากลางจังหวัด',
        senderOrg: 'สำนักงานส่งเสริมการปกครองท้องถิ่นจังหวัด',
        urgency: 'ด่วน',
        docType: 'INBOUND',
        status: 'PENDING',
        receivedDate: '10 ธ.ค. 2569',
      },
      {
        docNumber: 'อด 0017.2/419',
        receiveNumber: 'ส.0419/2569',
        title: 'ส่งแบบรายงานผลการดำเนินงานตามตัวชี้วัดคำรับรองการปฏิบัติราชการ รอบ 6 เดือน',
        content: 'สำนักงาน ก.พ.ร. ขอส่งแบบรายงานผลการดำเนินงานตามตัวชี้วัด เพื่อโปรดตรวจสอบและรับรองข้อมูลภายในกำหนด',
        senderOrg: 'สำนักงาน ก.พ.ร.',
        urgency: 'ปกติ',
        docType: 'INBOUND',
        status: 'PENDING',
        receivedDate: '10 ธ.ค. 2569',
      },
      {
        docNumber: 'อด 0017.2/ว 412',
        receiveNumber: 'ออก 090/2569',
        title: 'ซักซ้อมแนวทางปฏิบัติการรับ-ส่งหนังสือราชการผ่านระบบสารบรรณกลาง (e-CMS)',
        content: 'แจ้งเวียนส่วนราชการในสังกัดถือปฏิบัติตามแนวทางการรับ-ส่งหนังสืออิเล็กทรอนิกส์อย่างเคร่งครัด',
        senderOrg: 'สำนักบริหารกลาง',
        urgency: 'ปกติ',
        docType: 'OUTBOUND',
        status: 'SIGNED',
        receivedDate: '09 ธ.ค. 2569',
        signedBy: 'นายสมชาย รักราชการ',
        note: 'ทราบ และแจ้งเวียนทุกกลุ่มงานถือปฏิบัติ',
        signedAt: new Date(),
      },
    ],
  })

  console.log('เพิ่มข้อมูลตัวอย่าง e-Saraban เรียบร้อยแล้ว')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
