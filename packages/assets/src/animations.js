/**
 * Mô tả chuyển động dùng chung. Mỗi khung là [mốc 0..1, giá trị].
 * Web chạy bằng Web Animations API, mobile bằng Animated.
 */
export const animations = {
  pop: { duration: 420, loop: false, scale: [[0, 0.6], [0.6, 1.08], [1, 1]] },
  float: { duration: 2800, loop: true, translateY: [[0, 0], [0.5, -6], [1, 0]] },
}
