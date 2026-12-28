// Tệp tham chiếu tạo chỉ mục (indexes) cho MongoDB bằng mongosh.
// Máy chủ @nuti/api đã tự động tạo các chỉ mục này khi khởi động hoặc chạy "npm run seed".
// Bạn chỉ cần chạy thủ công tệp này nếu muốn khởi tạo trước trên mongosh:
//   mongosh "mongodb://127.0.0.1:27017/nuti" mongodb/init-indexes.mongosh.js

const database = db.getSiblingDB('nuti');

database.users.createIndexes([
  { key: { id: 1 }, unique: true },
  { key: { email: 1 }, unique: true },
  { key: { createdAt: -1, id: 1 } },
]);

database.password_resets.createIndexes([
  { key: { tokenHash: 1 }, unique: true },
  { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
]);

// Đăng nhập bằng Google và Facebook
database.identities.createIndexes([
  { key: { key: 1 }, unique: true },
  { key: { userId: 1 } },
]);
database.oauth_flows.createIndexes([
  { key: { key: 1 }, unique: true },
  { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
]);

database.translation_reports.createIndexes([
  { key: { id: 1 }, unique: true },
  { key: { createdAt: -1 } },
  { key: { userId: 1, status: 1 } },
]);

for (const name of ['words', 'word_sets', 'courses', 'exercises']) {
  database.getCollection(name).createIndexes([
    { key: { id: 1 }, unique: true },
    { key: { createdAt: -1, id: 1 } },
    { key: { status: 1 } },
  ]);
}

database.chapters.createIndexes([
  { key: { id: 1 }, unique: true },
  { key: { createdAt: -1, id: 1 } },
  { key: { courseId: 1, position: 1 } },
]);

database.lessons.createIndexes([
  { key: { id: 1 }, unique: true },
  { key: { createdAt: -1, id: 1 } },
  { key: { courseId: 1, position: 1 } },
  { key: { chapterId: 1, position: 1 } },
]);

database.questions.createIndexes([
  { key: { id: 1 }, unique: true },
  { key: { createdAt: -1, id: 1 } },
  { key: { exerciseId: 1, position: 1 } },
]);

for (const name of [
  'vocabulary',
  'folders',
  'activities',
  'lesson_progress',
  'translations',
  'exercise_results',
  'notifications',
  'settings',
]) {
  database.getCollection(name).createIndexes([
    { key: { userId: 1, id: 1 }, unique: true },
    { key: { userId: 1, createdAt: -1, id: 1 } },
  ]);
}

print('Đã tạo đầy đủ chỉ mục cho database MongoDB "nuti".');
