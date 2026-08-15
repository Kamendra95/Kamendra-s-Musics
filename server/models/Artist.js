const mongoose = require('mongoose');

const artistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    bio: { type: String, default: '' },
    category: { type: String, default: 'General', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Artist', artistSchema);
