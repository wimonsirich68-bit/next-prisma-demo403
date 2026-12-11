# คู่มือติดตั้งและรัน e-Saraban (Next.js + Prisma)

1. แตกไฟล์ทั้งหมดจาก ZIP นี้ไปวางทับในโฟลเดอร์ `next-prisma-demo403`
2. เปิด Terminal ใน VS Code แล้วรันคำสั่ง:
   ```bash
   npm install lucide-react prisma @prisma/client
   npm install -D tsx
   npx prisma init --datasource-provider sqlite
   ```
3. เพิ่ม `"prisma": { "seed": "tsx prisma/seed.ts" }` ลงใน `package.json`
4. สร้างฐานข้อมูลและรันโปรเจกต์:
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   npx prisma db seed
   npm run dev
   ```
5. เปิดเบราว์เซอร์ที่ `http://localhost:3000`
