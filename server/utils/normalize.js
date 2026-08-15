function toPlain(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === 'function') return doc.toObject();
  if (doc._doc) return doc._doc;
  return doc;
}

function normalize(doc) {
  const plain = toPlain(doc);
  if (!plain) return null;
  const out = { ...plain };
  const id = out._id != null ? String(out._id) : undefined;
  delete out._id;
  delete out.__v;
  return { id, ...out };
}

function normalizeMany(docs) {
  return docs.map(normalize).filter(Boolean);
}

module.exports = { normalize, normalizeMany };
