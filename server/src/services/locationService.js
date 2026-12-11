import { Location } from '../models/Location.js';
import { getMemoryStore, isMongoConnected } from './campusStore.js';

function matchesSearch(loc, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  const haystack = [loc.name, loc.shortName, loc.building, loc.category, loc.description]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export async function listLocations({ search = '', category = '' } = {}) {
  const normalizedCategory = category.trim().toLowerCase();

  if (isMongoConnected()) {
    const filter = { isActive: true };
    if (normalizedCategory) {
      filter.category = normalizedCategory;
    }
    const docs = await Location.find(filter).sort({ name: 1 }).lean();
    if (docs.length > 0 || (await Location.estimatedDocumentCount()) > 0) {
      return docs.filter((loc) => matchesSearch(loc, search));
    }
  }

  const fallback = getMemoryStore().locations.filter((loc) => loc.isActive !== false);
  return fallback.filter((loc) => {
    const categoryOk = normalizedCategory
      ? loc.category.toLowerCase() === normalizedCategory
      : true;
    return categoryOk && matchesSearch(loc, search);
  });
}

export async function getPopularLocations(limit = 5) {
  const safeLimit = Math.min(20, Math.max(1, Number(limit) || 5));

  if (isMongoConnected()) {
    const docs = await Location.find({ isActive: true })
      .sort({ visitCount: -1, name: 1 })
      .limit(safeLimit)
      .lean();
    if (docs.length > 0) {
      return docs;
    }
  }

  return [...getMemoryStore().locations]
    .filter((loc) => loc.isActive !== false)
    .sort((a, b) => (b.visitCount || 0) - (a.visitCount || 0) || a.name.localeCompare(b.name))
    .slice(0, safeLimit);
}

export async function findLocationById(idOrSlug, { incrementVisit = false } = {}) {
  const key = String(idOrSlug || '').trim();
  if (!key) return null;

  if (isMongoConnected()) {
    const query = { isActive: true, $or: [{ id: key }, { slug: key }] };
    const doc = incrementVisit
      ? await Location.findOneAndUpdate(query, { $inc: { visitCount: 1 } }, { new: true }).lean()
      : await Location.findOne(query).lean();
    if (doc) return doc;
  }

  const loc =
    getMemoryStore().locations.find(
      (item) => item.isActive !== false && (item.id === key || item.slug === key)
    ) || null;
  if (loc && incrementVisit) {
    loc.visitCount = (loc.visitCount || 0) + 1;
  }
  return loc;
}
