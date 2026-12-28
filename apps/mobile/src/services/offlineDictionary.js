import { Asset } from 'expo-asset'
import { File, FileMode } from 'expo-file-system'

const sources = {
  en: require('@nuti/assets/data/en-vi.db'),
  vi: require('@nuti/assets/data/vi-en.db'),
}

const load = async (from) => {
  const asset = Asset.fromModule(sources[from])
  await asset.downloadAsync()
  return new File(asset.localUri)
}

/** Từ điển đóng sẵn trong bản cài, nên dùng được ngay cả khi chưa từng có mạng. */
export const offlineDictionary = {
  prepare: () => Promise.all(Object.keys(sources).map(load)),
  async open(from) {
    const handle = (await load(from)).open(FileMode.ReadOnly)
    return (offset, length) => {
      handle.offset = offset
      return handle.readBytesSync(length)
    }
  },
}
