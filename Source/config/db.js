const mongoose = require('mongoose');
require('dotenv').config();
//mongodb://localhost:27017
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/data_pusher';
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri);

    // await mongoose.connect(uri, {
    //   useNewUrlParser: true,
    //   useUnifiedTopology: true
    // });
    console.log(`✅ MongoDB connected: ${uri}`);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
