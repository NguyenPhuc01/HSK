import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, FileText, Headphones, Lock } from 'lucide-react'
import { HSK1_EXAMS, HSK1_EXAMS_SOURCE_URL } from '../data/hsk1Exams'
import { lockExams } from '../lib/examsGate'

export default function ExamsPage() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8 lg:max-w-6xl">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 p-6 text-white shadow-xl md:p-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-200">
            Luyện đề HSK 1
          </p>
          <h2 className="text-2xl font-bold md:text-3xl">12 đề thi có file nghe & đáp án</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-teal-100 md:text-base">
            Xem đề PDF, nghe audio, đối chiếu đáp án ngay trong app. Nguồn tổng hợp từ QTEDU Quảng
            Ngãi.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={HSK1_EXAMS_SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-100 underline-offset-2 hover:underline"
            >
              Trang nguồn
              <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={() => lockExams()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
            >
              <Lock size={12} />
              Khóa lại
            </button>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HSK1_EXAMS.map((exam) => (
            <section
              key={exam.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{exam.title}</h3>
                  <p className="text-xs text-slate-500">{exam.code}</p>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">PDF đề</span>
                {exam.hasAnswers && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Đáp án</span>
                )}
                {exam.hasAudio && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-teal-700">
                    <Headphones size={12} />
                    Nghe
                  </span>
                )}
                {exam.hasListening && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    Tài liệu nghe
                  </span>
                )}
              </div>

              <div className="mt-auto flex flex-col gap-2">
                <Link
                  to={`/exams/${exam.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  Mở đề
                  <ArrowRight size={16} />
                </Link>
                <a
                  href={exam.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-center text-xs text-slate-500 hover:text-teal-600"
                >
                  Mở trên Google Drive
                </a>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
