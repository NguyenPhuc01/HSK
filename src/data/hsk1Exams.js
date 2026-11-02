import examFiles from './hsk1ExamFiles.json'

/** Nguồn tổng hợp đề (QTEDU Quảng Ngãi). */
export const HSK1_EXAMS_SOURCE_URL =
  'https://tiengtrungqteduqng.edu.vn/tong-hop-de-thi-hsk-1-co-file-nghe-va-dap-an/'

export const HSK1_EXAM_DOCS = [
  { key: 'exam', label: 'Đề thi' },
  { key: 'answers', label: 'Đáp án' },
  { key: 'listening', label: 'Tài liệu nghe' },
]

const EXAMS = examFiles.map((raw) => ({
  id: raw.id,
  code: raw.code,
  title: `Đề thi HSK 1 số ${Number(raw.id)}`,
  shortTitle: `Đề ${Number(raw.id)}`,
  folderId: raw.folderId,
  driveUrl: raw.driveUrl,
  files: raw.files,
  hasAudio: Boolean(raw.files?.audio?.path),
  hasListening: Boolean(raw.files?.listening?.path),
  hasAnswers: Boolean(raw.files?.answers?.path),
}))

export const HSK1_EXAMS = EXAMS

export function getExam(id) {
  return EXAMS.find((e) => e.id === id) ?? null
}

export function getExamPdfPath(exam, docKey = 'exam') {
  const file = exam?.files?.[docKey]
  return file?.path ? `${file.path}?v=1` : null
}

export function getExamAudioPath(exam) {
  return exam?.files?.audio?.path ?? null
}

export function availableExamDocs(exam) {
  return HSK1_EXAM_DOCS.filter((d) => exam?.files?.[d.key]?.path)
}
