import mongoose from 'mongoose';

// Point to a test database to avoid touching real data
process.env.MONGODB_URI = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/recallhero_test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'testsecret';
process.env.DISABLE_RECALL_CHECK = '1';
process.env.DISABLE_UPC_LOOKUP = '1';

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI!);
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
});
