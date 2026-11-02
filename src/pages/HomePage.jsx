import { Link } from 'react-router-dom'
import { ArrowLeftRight, ArrowRight, BookOpen, ClipboardList, FileText, Languages, PenLine, ScanSearch } from 'lucide-react'
import { HSK1_EXAMS } from '../data/hsk1Exams'
import { getTotalPages } from '../data/bookAudio'
import { getAudioCount } from '../data/audioManifests'
import { BOOK_LIST } from '../data/books'
import { VOCAB, getVocabByHanzi, loadLastVocab } from '../data/hsk1Vocab'
import { loadLastBookId, loadReadingPage } from '../hooks/useReadingProgress'

export default function HomePage() {
  const lastBookId = loadLastBookId()

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8 lg:max-w-6xl">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 p-6 text-white shadow-xl md:p-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-200">
            HSK Standard Course 1
          </p>
          <h2 className="text-2xl font-bold md:text-3xl">Giáo trình + Học từ</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-teal-100 md:text-base">
            Đọc PDF kèm audio, hoặc ôn từ HSK 1–2 và tên quốc gia với chữ Hán, nét viết và pinyin.
          </p>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BOOK_LIST.map((book) => {
            const savedPage = loadReadingPage(book.id)
            const totalPages = getTotalPages(book.id)
            const audioCount = getAudioCount(book.id)
            const isLast = lastBookId === book.id
            const Icon = book.id === 'textbook' ? BookOpen : ClipboardList

            return (
              <section
                key={book.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{book.title}</h3>
                    <p className="text-xs text-slate-500">{book.subtitle}</p>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    {totalPages} trang
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    {audioCount} audio
                  </span>
                  {isLast && (
                    <span className="rounded-full bg-teal-100 px-2.5 py-1 text-teal-700">
                      Đọc gần đây
                    </span>
                  )}
                </div>

                <div className="mt-auto flex flex-col gap-2">
                  <Link
                    to={`/read/${book.id}/${savedPage}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                  >
                    {savedPage > 1 ? `Tiếp tục trang ${savedPage}` : 'Bắt đầu đọc'}
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    to={`/read/${book.id}/1`}
                    className="text-center text-xs text-slate-500 hover:text-teal-600"
                  >
                    Từ trang 1
                  </Link>
                </div>
              </section>
            )
          })}

          <VocabHomeCard />
          <WriteHomeCard />
          <RecognizeHomeCard />
          <TranslateHomeCard />
          <ExamsHomeCard />
        </div>
      </div>
    </div>
  )
}

function VocabHomeCard() {
  const lastHanzi = loadLastVocab()
  const lastWord = lastHanzi ? getVocabByHanzi(lastHanzi) : null

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
          <Languages size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Học từ</h3>
          <p className="text-xs text-slate-500">Chữ Hán to, nét viết, pinyin và nghĩa</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{VOCAB.length} từ</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Nét viết + TTS</span>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Link
          to="/vocab"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Danh sách từ
          <ArrowRight size={16} />
        </Link>
        {lastWord && (
          <Link
            to={`/vocab/${encodeURIComponent(lastWord.hanzi)}`}
            className="text-center text-xs text-slate-500 hover:text-teal-600"
          >
            Tiếp tục {lastWord.hanzi}
          </Link>
        )}
      </div>
    </section>
  )
}

function WriteHomeCard() {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
          <PenLine size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Luyện viết</h3>
          <p className="text-xs text-slate-500">Viết tay → nhận diện → pinyin + nghĩa VI</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">OCR chữ Hán</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Cảm ứng</span>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Link
          to="/write"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Bắt đầu viết
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

function RecognizeHomeCard() {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
          <ScanSearch size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Nhận diện chữ</h3>
          <p className="text-xs text-slate-500">Nhìn chữ Hán → chọn nghĩa</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Quiz 4 đáp án</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Ôn chữ yếu</span>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Link
          to="/recognize"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Bắt đầu luyện
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

function TranslateHomeCard() {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
          <ArrowLeftRight size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Luyện dịch</h3>
          <p className="text-xs text-slate-500">Câu Việt → gõ tiếng Trung</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Đúng công thức</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">Sai mới hiện gợi ý</span>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Link
          to="/translate"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Bắt đầu dịch
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

function ExamsHomeCard() {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
          <FileText size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Luyện đề</h3>
          <p className="text-xs text-slate-500">12 đề HSK 1 — PDF + nghe + đáp án</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
          {HSK1_EXAMS.length} đề
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">File nghe</span>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Link
          to="/exams"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Xem danh sách
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}
