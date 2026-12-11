'use client'

import React, { useEffect, useState } from 'react'
import {
  FileCheck2, LayoutDashboard, FolderSearch, PenTool, FilePlus2,
  Archive, ShieldCheck, Menu, X, ChevronRight, Search, Plus,
  Clock, Inbox, Send, CheckCircle2, FileText
} from 'lucide-react'

interface DocumentItem {
  id: number
  docNumber: string
  receiveNumber: string | null
  title: string
  content: string
  senderOrg: string
  urgency: string
  docType: string
  status: string
  receivedDate: string
  note: string | null
  signedBy: string | null
}

interface Stats {
  pendingCount: number
  urgentPendingCount: number
  inboundToday: number
  signedCount: number
  outboundCount: number
}

export default function ESarabanApp() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'registry' | 'detail' | 'create'>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [stats, setStats] = useState<Stats>({
    pendingCount: 0,
    urgentPendingCount: 0,
    inboundToday: 18,
    signedCount: 142,
    outboundCount: 90,
  })
  const [filterMode, setFilterMode] = useState<'ALL' | 'PENDING' | 'URGENT'>('PENDING')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null)
  const [signNote, setSignNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    docNumber: 'อด 0017.2/ว 420',
    title: '',
    senderOrg: 'สำนักบริหารกลาง',
    urgency: 'ปกติ',
    docType: 'OUTBOUND',
    content: '',
  })

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3500)
  }

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/documents')
      const data = await res.json()
      setDocuments(data.documents || [])
      if (data.stats) setStats(data.stats)
      if (!selectedDoc && data.documents?.length > 0) {
        setSelectedDoc(data.documents[0])
      }
    } catch {
      showToast('เกิดข้อผิดพลาดในการโหลดข้อมูล')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  const handleSignDocument = async (docId: number) => {
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'SIGNED',
          note: signNote || 'เห็นชอบตามเสนอ ลงนามแล้ว',
          signedBy: 'นายสมชาย รักราชการ',
        }),
      })
      if (res.ok) {
        showToast('ลงนามอิเล็กทรอนิกส์และบันทึกลงฐานข้อมูลเรียบร้อย')
        setSignNote('')
        await fetchDocuments()
        setActiveTab('dashboard')
      }
    } catch {
      showToast('ไม่สามารถลงนามได้')
    }
  }

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        showToast('ออกเลขหนังสือและบันทึกลงฐานข้อมูลแล้ว')
        setFormData({ ...formData, title: '', content: '' })
        await fetchDocuments()
        setActiveTab('dashboard')
      }
    } catch {
      showToast('ไม่สามารถสร้างหนังสือได้')
    }
  }

  const filteredDocs = documents.filter((doc) => {
    const matchSearch =
      doc.docNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.senderOrg.toLowerCase().includes(searchQuery.toLowerCase())

    if (!matchSearch) return false
    if (activeTab === 'dashboard') {
      if (filterMode === 'PENDING') return doc.status === 'PENDING'
      if (filterMode === 'URGENT') return doc.urgency === 'ด่วนที่สุด' || doc.urgency === 'ด่วนมาก' || doc.urgency === 'ด่วน'
    }
    return true
  })

  const urgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'ด่วนที่สุด':
        return 'bg-rose-50 text-rose-600 border-rose-200'
      case 'ด่วนมาก':
        return 'bg-amber-50 text-amber-600 border-amber-200'
      case 'ด่วน':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200'
    }
  }

  const tabTitles: Record<string, string> = {
    dashboard: 'ภาพรวมงานสารบรรณและหนังสือเข้า',
    registry: 'ทะเบียนรับ-ส่งและสืบค้นเอกสาร',
    detail: 'รายละเอียดหนังสือ & ลงนามอิเล็กทรอนิกส์',
    create: 'ลงทะเบียนออกเลข & สร้างร่างหนังสือ',
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8fafc]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#0f2342] text-slate-300 flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 shadow-xl ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-white text-lg tracking-wide block leading-tight">e-Saraban</span>
              <span className="text-[11px] text-blue-300 font-medium tracking-wider uppercase">Civic Digital Office</span>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-5 px-3 space-y-1.5">
          <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            เมนูหลักระบบงานสารบรรณ
          </div>

          <button
            onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false) }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'dashboard' ? 'bg-blue-600/25 border-l-4 border-blue-500 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-5 h-5 text-blue-400" />
              <span>Dashboard & Inbox</span>
            </div>
            <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {stats.pendingCount}
            </span>
          </button>

          <button
            onClick={() => { setActiveTab('registry'); setMobileMenuOpen(false) }}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'registry' ? 'bg-blue-600/25 border-l-4 border-blue-500 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <FolderSearch className="w-5 h-5 text-slate-400" />
            <span>ทะเบียนรับ-ส่งและสืบค้น</span>
          </button>

          <button
            onClick={() => { setActiveTab('detail'); setMobileMenuOpen(false) }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'detail' ? 'bg-blue-600/25 border-l-4 border-blue-500 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <PenTool className="w-5 h-5 text-slate-400" />
              <span>รายละเอียด & ลงนาม</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-amber-400" />
          </button>

          <button
            onClick={() => { setActiveTab('create'); setMobileMenuOpen(false) }}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'create' ? 'bg-blue-600/25 border-l-4 border-blue-500 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <FilePlus2 className="w-5 h-5 text-slate-400" />
            <span>ลงทะเบียนออกเลข & สร้างร่าง</span>
          </button>

          <div className="pt-5 pb-2 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            เครื่องมือเพิ่มเติม
          </div>
          <button
            onClick={() => showToast('เชื่อมต่อฐานข้อมูล SQLite ผ่าน Prisma เรียบร้อย')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <Archive className="w-5 h-5" />
            <span>คลังจัดเก็บเอกสาร (Archive)</span>
          </button>
          <button
            onClick={() => showToast('ใบรับรองอิเล็กทรอนิกส์ (NRCA) สถานะ: ปกติ')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>ตรวจสอบลายเซ็นดิจิทัล</span>
          </button>
        </div>

        <div className="p-4 border-t border-slate-700/60 bg-[#0b1b34]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-400 flex items-center justify-center text-white font-bold text-sm">
              สม
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">นายสมชาย รักราชการ</p>
              <p className="text-xs text-blue-300 truncate">ผู้อำนวยการกองยุทธศาสตร์ฯ</p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0b1b34]" />
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>สำนักบริหารกลาง</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-blue-600 font-semibold">{tabTitles[activeTab]}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">{tabTitles[activeTab]}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาเลขที่หนังสือ, เรื่อง..."
                className="pl-9 pr-4 py-2 bg-slate-100 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => setActiveTab('create')}
              className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>ออกเลขหนังสือใหม่</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {(activeTab === 'dashboard' || activeTab === 'registry') && (
            <>
              {activeTab === 'dashboard' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex justify-between items-center">
                    <div>
                      <p className="text-xs font-medium text-slate-500">รอดำเนินการ / รอลงนาม</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{stats.pendingCount} <span className="text-sm font-normal text-slate-500">ฉบับ</span></p>
                      <p className="text-xs text-rose-500 mt-1">ด่วนที่สุด/ด่วนมาก {stats.urgentPendingCount} ฉบับ</p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex justify-between items-center">
                    <div>
                      <p className="text-xs font-medium text-slate-500">หนังสือรับเข้าวันนี้</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{stats.inboundToday} <span className="text-sm font-normal text-slate-500">ฉบับ</span></p>
                      <p className="text-xs text-emerald-600 mt-1">รับผ่าน e-CMS 100%</p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Inbox className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex justify-between items-center">
                    <div>
                      <p className="text-xs font-medium text-slate-500">ลงนามแล้ว (เดือนนี้)</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{stats.signedCount} <span className="text-sm font-normal text-slate-500">ฉบับ</span></p>
                      <p className="text-xs text-blue-600 mt-1">เฉลี่ย 2.4 ชม./ฉบับ</p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex justify-between items-center">
                    <div>
                      <p className="text-xs font-medium text-slate-500">หนังสือส่งออกทั้งหมด</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{stats.outboundCount} <span className="text-sm font-normal text-slate-500">ฉบับ</span></p>
                      <p className="text-xs text-slate-500 mt-1">ล่าสุด อด 0017.2/ว 412</p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Send className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {activeTab === 'dashboard' ? 'กล่องหนังสือเข้าและรออนุมัติ (Action Required)' : 'ทะเบียนหนังสือทั้งหมดในระบบ'}
                    </h3>
                    <p className="text-xs text-slate-500">คลิกที่รายการหนังสือเพื่อเปิดอ่านรายละเอียด เกษียนหนังสือ หรือลงนามอิเล็กทรอนิกส์</p>
                  </div>

                  {activeTab === 'dashboard' && (
                    <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-medium">
                      <button
                        onClick={() => setFilterMode('ALL')}
                        className={`px-3 py-1.5 rounded-lg ${filterMode === 'ALL' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'}`}
                      >
                        ทั้งหมด
                      </button>
                      <button
                        onClick={() => setFilterMode('PENDING')}
                        className={`px-3 py-1.5 rounded-lg ${filterMode === 'PENDING' ? 'bg-[#2563eb] text-white' : 'text-slate-600'}`}
                      >
                        รอลงนาม
                      </button>
                      <button
                        onClick={() => setFilterMode('URGENT')}
                        className={`px-3 py-1.5 rounded-lg ${filterMode === 'URGENT' ? 'bg-white shadow-xs text-rose-600' : 'text-slate-600'}`}
                      >
                        ชั้นความเร็ว: ด่วน
                      </button>
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 text-xs font-semibold text-slate-500 border-b border-slate-100">
                        <th className="py-3.5 px-4">ชั้นความเร็ว</th>
                        <th className="py-3.5 px-4">เลขที่หนังสือ / เลขรับ</th>
                        <th className="py-3.5 px-4">เรื่อง</th>
                        <th className="py-3.5 px-4">จากหน่วยงาน</th>
                        <th className="py-3.5 px-4">วันที่รับ</th>
                        <th className="py-3.5 px-4">สถานะ</th>
                        <th className="py-3.5 px-4 text-right">ดำเนินการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loading ? (
                        <tr><td colSpan={7} className="py-8 text-center text-slate-400">กำลังโหลดข้อมูลจาก Prisma...</td></tr>
                      ) : filteredDocs.length === 0 ? (
                        <tr><td colSpan={7} className="py-8 text-center text-slate-400">ไม่พบรายการหนังสือ</td></tr>
                      ) : (
                        filteredDocs.map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3.5 px-4">
                              <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold border ${urgencyBadge(doc.urgency)}`}>
                                {doc.urgency}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-900">{doc.docNumber}</div>
                              <div className="text-xs text-slate-400">เลขทะเบียน: {doc.receiveNumber}</div>
                            </td>
                            <td className="py-3.5 px-4 max-w-md truncate font-medium text-slate-800">{doc.title}</td>
                            <td className="py-3.5 px-4 text-slate-600">{doc.senderOrg}</td>
                            <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">{doc.receivedDate}</td>
                            <td className="py-3.5 px-4">
                              {doc.status === 'PENDING' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> รอลงนาม
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ลงนามแล้ว
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => { setSelectedDoc(doc); setActiveTab('detail') }}
                                className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                              >
                                <PenTool className="w-3.5 h-3.5" />
                                <span>{doc.status === 'PENDING' ? 'ลงนาม' : 'เปิดดู'}</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'detail' && selectedDoc && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold border mb-2 ${urgencyBadge(selectedDoc.urgency)}`}>
                      {selectedDoc.urgency}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">{selectedDoc.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">เลขที่หนังสือ: {selectedDoc.docNumber} | จาก: {selectedDoc.senderOrg}</p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <div className="text-slate-700 leading-relaxed whitespace-pre-line min-h-[200px]">
                  {selectedDoc.content}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 h-fit">
                <h4 className="font-bold text-slate-900">การเกษียนหนังสือ & ลงนาม</h4>
                {selectedDoc.status === 'PENDING' ? (
                  <>
                    <textarea
                      rows={4}
                      value={signNote}
                      onChange={(e) => setSignNote(e.target.value)}
                      placeholder="ระบุข้อความเกษียนหนังสือ เช่น เห็นชอบตามเสนอ..."
                      className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={() => handleSignDocument(selectedDoc.id)}
                      className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <PenTool className="w-4 h-4" />
                      <span>ยืนยันลงนามอิเล็กทรอนิกส์</span>
                    </button>
                  </>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm space-y-1">
                    <p className="font-bold text-emerald-800">ลงนามเรียบร้อยแล้ว</p>
                    <p className="text-emerald-700">ผู้ลงนาม: {selectedDoc.signedBy}</p>
                    <p className="text-emerald-700">ข้อความเกษียน: {selectedDoc.note || '-'}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'create' && (
            <form onSubmit={handleCreateDocument} className="max-w-2xl bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-lg text-slate-900">ลงทะเบียนออกเลขหนังสือใหม่</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">เลขที่หนังสือ</label>
                  <input
                    required
                    value={formData.docNumber}
                    onChange={(e) => setFormData({ ...formData, docNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">ชั้นความเร็ว</label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="ปกติ">ปกติ</option>
                    <option value="ด่วน">ด่วน</option>
                    <option value="ด่วนมาก">ด่วนมาก</option>
                    <option value="ด่วนที่สุด">ด่วนที่สุด</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">เรื่อง</label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="ระบุชื่อเรื่องหนังสือราชการ..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">หน่วยงานเจ้าของเรื่อง</label>
                <input
                  required
                  value={formData.senderOrg}
                  onChange={(e) => setFormData({ ...formData, senderOrg: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">รายละเอียด / เนื้อหา</label>
                <textarea
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button type="submit" className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-6 py-2.5 rounded-xl font-semibold text-sm">
                บันทึกและออกเลขหนังสือ
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  )
}
