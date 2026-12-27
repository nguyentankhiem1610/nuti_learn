import { isUserCollection } from './schema.js'

/** Kết nối dữ liệu MongoDB qua máy chủ REST API (@nuti/api). */
export function createMongoDriver({ api }) {
  return {
    list: (name) => api.request(`/api/collections/${name}`),
    create: (name, item) => api.request(`/api/collections/${name}`, { method: 'POST', body: item }),
    update: (name, id, patch) =>
      api.request(`/api/collections/${name}/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
    async remove(name, id) {
      await api.request(`/api/collections/${name}/${encodeURIComponent(id)}`, { method: 'DELETE' })
    },
    async clear(name) {
      if (!isUserCollection(name)) throw new Error('Chỉ xóa được dữ liệu của chính bạn.')
      await api.request(`/api/collections/${name}`, { method: 'DELETE' })
    },
  }
}
