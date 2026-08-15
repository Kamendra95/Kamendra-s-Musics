const db = require('../config/db');
const { models: jsonModels } = require('../storage/jsonStore');

const mongooseModels = {
  Song: require('./Song'),
  Artist: require('./Artist'),
  Category: require('./Category'),
  User: require('./User'),
  Favorite: require('./Favorite'),
  Setting: require('./Setting'),
};

const JSON_COLLECTIONS = {
  Song: 'songs',
  Artist: 'artists',
  Category: 'categories',
  User: 'users',
  Favorite: 'favorites',
  Setting: 'settings',
};

module.exports = {
  db,
  model(name) {
    if (db.connected) return mongooseModels[name];
    return jsonModels[JSON_COLLECTIONS[name]];
  },
};
