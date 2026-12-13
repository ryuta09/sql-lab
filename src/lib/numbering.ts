import { chapters, problems } from '#/problems'
import type { Problem } from '#/problems/types'

/** 「1. データを取り出す」→「データを取り出す」 */
export function chapterLabel(title: string) {
  return title.replace(/^\d+\.\s*/, '')
}

export function chapterNumber(chapterId: string) {
  return chapters.findIndex((c) => c.id === chapterId) + 1
}

/** 問題番号 (例: 1-2 = 第1章の2問目) */
export function problemNumber(problem: Problem) {
  const inChapter = problems.filter((p) => p.chapterId === problem.chapterId)
  return `${chapterNumber(problem.chapterId)}-${inChapter.findIndex((p) => p.id === problem.id) + 1}`
}
