require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const budgetRoutes = require('./routes/budget');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
// Note: We are configuring the routes here. 
// They will be loaded effectively once the files are written.
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budget', budgetRoutes);

// MongoDB Connection
const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;
    
    if (!uri || uri === '') {
      console.log('Starting in-memory MongoDB instance...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
    }

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected successfully to ' + uri);
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
