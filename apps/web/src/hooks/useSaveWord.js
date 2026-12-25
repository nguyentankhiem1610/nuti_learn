import { useCollection, useNuti } from '@nuti/shared/react'
import { useAction } from './useAction.js'

/** Lưu từ trong từ điển vào bộ từ vựng cá nhân và biết từ nào đã lưu. */
export function useSaveWord() {
  const { study } = useNuti()
  const vocabulary = useCollection('vocabulary')
  const { busy, run } = useAction()
  const isSaved = (word) => vocabulary.items.some((item) => item.word.toLowerCase() === word.word.toLowerCase())
  const save = (word) => run(() => study.saveWord(word), `Đã lưu “${word.word}” vào từ vựng`)
  return { busy, isSaved, save }
}
