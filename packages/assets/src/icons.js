/** Đổi chuỗi SVG thành địa chỉ dùng được trong thẻ img. */
export const toDataUri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`
