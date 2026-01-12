const slugify = (text) => {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start of text
    .replace(/-+$/, '');            // Trim - from end of text
};

const generateUniqueSlug = async (Model, title, excludeId = null) => {
  let slug = slugify(title);
  let originalSlug = slug;
  let counter = 1;
  
  // Check if slug exists
  let query = { slug };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  let exists = await Model.findOne(query);
  
  // If slug exists, append number
  while (exists) {
    slug = `${originalSlug}-${counter}`;
    query = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    exists = await Model.findOne(query);
    counter++;
  }
  
  return slug;
};

module.exports = { slugify, generateUniqueSlug };