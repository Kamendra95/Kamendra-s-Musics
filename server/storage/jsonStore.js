const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', 'data', 'db.json');

const initialState = {
  songs: [],
  artists: [],
  categories: [],
  users: [],
  favorites: [],
  settings: [],
};

let db = load();

function load() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return { ...JSON.parse(JSON.stringify(initialState)), ...parsed };
  } catch {
    return JSON.parse(JSON.stringify(initialState));
  }
}

function persist() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('[jsonStore] persist failed:', err.message);
  }
}

function newId() {
  return crypto.randomUUID();
}

function matches(doc, filter) {
  for (const [key, cond] of Object.entries(filter || {})) {
    if (key === '$or' && Array.isArray(cond)) {
      if (!cond.some((sub) => matches(doc, sub))) return false;
      continue;
    }
    if (cond && typeof cond === 'object') {
      if ('$in' in cond && !cond.$in.includes(doc[key])) return false;
      if ('$nin' in cond && cond.$nin.includes(doc[key])) return false;
      if ('$ne' in cond && doc[key] === cond.$ne) return false;
      if ('$gt' in cond && !(doc[key] > cond.$gt)) return false;
      if ('$gte' in cond && !(doc[key] >= cond.$gte)) return false;
      if ('$lt' in cond && !(doc[key] < cond.$lt)) return false;
      if ('$lte' in cond && !(doc[key] <= cond.$lte)) return false;
      if ('$regex' in cond) {
        const re = new RegExp(cond.$regex, cond.$options || '');
        if (!re.test(String(doc[key] ?? ''))) return false;
      }
      continue;
    }
    if (doc[key] !== cond) return false;
  }
  return true;
}

function applyUpdate(doc, update) {
  if (!update) return;
  if (update.$set) Object.assign(doc, update.$set);
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) {
      doc[k] = (Number(doc[k]) || 0) + v;
    }
  }
  if (update.$push) {
    for (const [k, v] of Object.entries(update.$push)) {
      if (!Array.isArray(doc[k])) doc[k] = [];
      doc[k].push(v);
    }
  }
  for (const [k, v] of Object.entries(update)) {
    if (k.startsWith('$')) continue;
    doc[k] = v;
  }
}

function serialize(doc) {
  return { ...doc };
}

function findQuery(collection, filter) {
  let rows = db[collection].filter((d) => matches(d, filter));
  let skipCount = 0;
  let limitCount = null;

  const query = {
    sort(sortObj) {
      const [field, dir] = Object.entries(sortObj || {})[0] || [null, null];
      if (field) {
        rows = [...rows].sort((a, b) => {
          const av = a[field];
          const bv = b[field];
          if (av === bv) return 0;
          const cmp = av > bv ? 1 : -1;
          return dir >= 0 ? cmp : -cmp;
        });
      }
      return query;
    },
    skip(n) {
      skipCount = Number(n) || 0;
      return query;
    },
    limit(n) {
      limitCount = Number(n) || null;
      return query;
    },
    then(resolve, reject) {
      let result = rows;
      if (skipCount) result = result.slice(skipCount);
      if (limitCount) result = result.slice(0, limitCount);
      resolve(result.map(serialize));
    },
  };
  return query;
}

function makeModel(collection) {
  return {
    find(filter = {}, opts = {}) {
      const query = findQuery(collection, filter);
      if (opts.sort) query.sort(opts.sort);
      if (opts.skip) query.skip(opts.skip);
      if (opts.limit) query.limit(opts.limit);
      return query;
    },
    async findOne(filter = {}) {
      const doc = db[collection].find((d) => matches(d, filter));
      return doc ? serialize(doc) : null;
    },
    async findById(id) {
      const doc = db[collection].find((d) => d._id === String(id));
      return doc ? serialize(doc) : null;
    },
    async create(data) {
      const now = new Date().toISOString();
      const doc = { _id: newId(), ...data, createdAt: now, updatedAt: now };
      db[collection].push(doc);
      persist();
      return serialize(doc);
    },
    async insertMany(docs) {
      const now = new Date().toISOString();
      const created = docs.map((d) => ({
        _id: newId(),
        ...d,
        createdAt: now,
        updatedAt: now,
      }));
      db[collection].push(...created);
      persist();
      return created.map(serialize);
    },
    async findByIdAndUpdate(id, update, opts = {}) {
      const idx = db[collection].findIndex((d) => d._id === String(id));
      if (idx === -1) return null;
      const doc = db[collection][idx];
      applyUpdate(doc, update);
      doc.updatedAt = new Date().toISOString();
      persist();
      return serialize(doc);
    },
    async findOneAndUpdate(filter, update, opts = {}) {
      const idx = db[collection].findIndex((d) => matches(d, filter));
      if (idx === -1) return null;
      const doc = db[collection][idx];
      applyUpdate(doc, update);
      doc.updatedAt = new Date().toISOString();
      persist();
      return serialize(doc);
    },
    async findByIdAndDelete(id) {
      const idx = db[collection].findIndex((d) => d._id === String(id));
      if (idx === -1) return null;
      const [removed] = db[collection].splice(idx, 1);
      persist();
      return serialize(removed);
    },
    async deleteMany(filter = {}) {
      const before = db[collection].length;
      db[collection] = db[collection].filter((d) => !matches(d, filter));
      const deleted = before - db[collection].length;
      if (deleted) persist();
      return { deletedCount: deleted };
    },
    async countDocuments(filter = {}) {
      return db[collection].filter((d) => matches(d, filter)).length;
    },
    async distinct(field, filter = {}) {
      const set = new Set();
      db[collection].filter((d) => matches(d, filter)).forEach((d) => set.add(d[field]));
      return [...set];
    },
    _raw() {
      return db[collection];
    },
  };
}

const models = {
  songs: makeModel('songs'),
  artists: makeModel('artists'),
  categories: makeModel('categories'),
  users: makeModel('users'),
  favorites: makeModel('favorites'),
  settings: makeModel('settings'),
};

module.exports = {
  models,
  getDb: () => db,
  persist,
};
