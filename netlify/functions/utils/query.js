export function buildQuery(search, additionalFilters = {}) {
  const query = { ...additionalFilters };

  if (search && search.trim()) {
    const searchRegex = { $regex: escapeRegex(search), $options: 'i' };
    const orConditions = [];

    if (additionalFilters.$or) {
      orConditions.push(...additionalFilters.$or);
    }

    orConditions.push(
      { name: searchRegex },
      { title: searchRegex },
      { email: searchRegex },
      { description: searchRegex },
      { status: searchRegex },
      { type: searchRegex },
      { category: searchRegex },
      { firstName: searchRegex },
      { lastName: searchRegex },
      { address: searchRegex },
      { city: searchRegex },
      { country: searchRegex },
      { phone: searchRegex },
      { product: searchRegex },
      { sku: searchRegex },
      { _id: searchRegex }
    );

    query.$or = orConditions;
  }

  return query;
}

export function buildSort(sortField, sortOrder) {
  if (!sortField) return { _id: -1 };

  const sort = {};
  sort[sortField] = sortOrder === 'asc' ? 1 : -1;
  return sort;
}

export function buildPagination(page, limit) {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  return { skip, limit: limitNum, page: pageNum };
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildSearchFilters(search, columns) {
  if (!search || !columns || columns.length === 0) {
    return {};
  }

  const searchRegex = { $regex: escapeRegex(search), $options: 'i' };
  const orConditions = columns.map(col => ({ [col]: searchRegex }));

  return { $or: orConditions };
}