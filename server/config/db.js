const mongoose = require('mongoose');

const state = { connected: false };

async function connect() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log('[db] MONGO_URI not set — using built-in JSON storage.');
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    state.connected = true;
    console.log('[db] MongoDB connected:', uri.split('@').pop());
    return true;
  } catch (err) {
    console.warn('[db] MongoDB connection failed — falling back to built-in JSON storage.');
    console.warn('[db] Reason:', err.message);
    return false;
  }
}

module.exports = {
  connect,
  get connected() {
    return state.connected;
  },
};
