import { Asset } from 'expo-asset'
import { File, FileMode } from 'expo-file-system'

const source = require('@nuti/assets/data/en-vi.db')

const load = async () => {
  const asset = Asset.fromModule(source)
  await asset.downloadAsync()
  return new File(asset.localUri)
}

/** Từ điển đóng sẵn trong bản cài, nên dùng được ngay cả khi chưa từng có mạng. */
export const offlineDictionary = {
  prepare: load,
  async open() {
    const handle = (await load()).open(FileMode.ReadOnly)
    return (offset, length) => {
      handle.offset = offset
      return handle.readBytesSync(length)
    }
  },
}
