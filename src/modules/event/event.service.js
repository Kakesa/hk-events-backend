const Event = require('./event.model');
const slugify = require('slugify');
const Analytics = require('../analytics/analytics.model');
const Guest = require('../guest/guest.model');
const { uploadImage } = require('../../services/cloudinary.service');
const { computeDrinkStats } = require('../../utils/drinkStats');
const { normalizeRichTextInput, isRichTextEmpty } = require('../../utils/sanitizeHtml');

// =======================
// FILE HANDLING
// =======================
const saveCoverImage = async (file) => uploadImage(file, 'hk-events/covers');

// =======================
// SLUG GENERATOR
// =======================
const generateUniqueSlug = async (title) => {
  const baseSlug = slugify(title, { lower: true, strict: true });
  let slug = baseSlug;
  let counter = 1;

  while (await Event.exists({ slug })) {
    slug = `${baseSlug}-${counter++}`;
  }

  return slug;
};

// =======================
// MAPPER POUR FRONT
// =======================
const mapEvent = (event) => {
  const obj = event.toObject();
  obj.id = obj._id.toString();
  return obj;
};

// =======================
// CREATE EVENT
// =======================
const applyRichTextFields = (payload = {}) => {
  const data = { ...payload };

  if (Object.prototype.hasOwnProperty.call(data, 'description')) {
    data.description = normalizeRichTextInput(data.description);
  }

  if (Object.prototype.hasOwnProperty.call(data, 'location')) {
    data.location = normalizeRichTextInput(data.location);
    if (isRichTextEmpty(data.location)) {
      const error = new Error('Lieu requis');
      error.status = 400;
      throw error;
    }
  }

  return data;
};

const createEvent = async (eventData, file) => {
  const data = {
    ...applyRichTextFields(eventData),
    published: false,
    slug: await generateUniqueSlug(eventData.title),
  };

  if (file) data.coverImage = await saveCoverImage(file);

  const event = await Event.create(data);
  
  // Create empty analytics for new event
  await Analytics.create({ eventId: event._id });
  
  return mapEvent(event);
};

// =======================
// READ EVENTS
// =======================
const getEventsByUser = async (userId) => {
  const events = await Event.find({ userId }).sort({ createdAt: -1 });
  return events.map(mapEvent);
};

// ✨ SUPERADMIN: Get all events from all users
const getAllEvents = async () => {
  const events = await Event.find().sort({ createdAt: -1 }).populate('userId', 'name email');
  return events.map(mapEvent);
};

const getEventById = async (eventId, userId, isSuperadmin = false) => {
  let query = { _id: eventId };
  
  // Si pas superadmin, vérifier l'ownership
  if (!isSuperadmin) {
    query.userId = userId;
  }
  
  const event = await Event.findOne(query);
  if (!event) throw new Error('Événement non trouvé');
  return mapEvent(event);
};

// =======================
// SANITIZE UPDATE PAYLOAD
// =======================
const sanitizeEventUpdateData = (raw = {}) => {
  const data = { ...raw };
  delete data.slug;
  delete data.invitationLink;
  delete data.userId;
  delete data._id;
  delete data.id;
  delete data.published;
  delete data.guestbook;
  delete data.seating;
  delete data.createdAt;
  delete data.updatedAt;
  delete data.__v;

  for (const key of Object.keys(data)) {
    if (data[key] === undefined || data[key] === 'undefined' || data[key] === 'null') {
      delete data[key];
    }
  }

  return data;
};

const buildOwnershipError = (message = 'Événement non trouvé') => {
  const error = new Error(message);
  error.status = 404;
  return error;
};

// =======================
// UPDATE EVENT
// =======================
const updateEvent = async (eventId, userId, data, file, isSuperadmin = false) => {
  const updateData = applyRichTextFields(sanitizeEventUpdateData(data));
  if (file) updateData.coverImage = await saveCoverImage(file);

  const query = { _id: eventId };
  if (!isSuperadmin) {
    query.userId = userId;
  }

  const event = await Event.findOneAndUpdate(query, updateData, { new: true, runValidators: true });
  if (!event) throw buildOwnershipError();
  return mapEvent(event);
};

// =======================
// DELETE EVENT
// =======================
const deleteEvent = async (eventId, userId, isSuperadmin = false) => {
  const query = { _id: eventId };
  if (!isSuperadmin) {
    query.userId = userId;
  }

  const event = await Event.findOneAndDelete(query);
  if (!event) throw buildOwnershipError();
  try {
    const { cleanupEventSeating } = require('../seating/seating.service');
    await cleanupEventSeating(eventId);
  } catch (err) {
    console.error('Erreur nettoyage seating:', err.message);
  }
  return mapEvent(event);
};

// =======================
// PUBLISH EVENT
// =======================
const publishEvent = async (eventId, userId) => {
  const event = await Event.findOneAndUpdate({ _id: eventId, userId }, { published: true }, { new: true });
  if (!event) throw new Error('Événement non trouvé');
  return mapEvent(event);
};

// =======================
// PUBLIC EVENT
// =======================
const getPublicEventBySlug = async (slug) => {
  const event = await Event.findOne({ slug, published: true });
  if (!event) throw new Error('Événement non disponible');
  return mapEvent(event);
};

const getEventPublicById = async (eventId) => {
  const event = await Event.findById(eventId);
  if (!event) throw new Error('Événement non trouvé');
  return mapEvent(event);
};

// =======================
// GUESTBOOK
// =======================
const addGuestBookPublic = async (slug, { guestName, message }) => {
  const event = await Event.findOne({ slug, published: true });
  if (!event) throw new Error('Événement non trouvé');

  event.guestbook.push({ guestName, message });
  await event.save();
  return mapEvent(event);
};

const addGuestBook = async (eventId, userId, { guestName, message }) => {
  const event = await Event.findOne({ _id: eventId, userId });
  if (!event) throw new Error('Événement non trouvé');

  // Add a single guestbook entry (previously duplicated)
  event.guestbook.push({ guestName, message });
  await event.save();
  return mapEvent(event);
};

// Reply to a guestbook message (organizer updates)
const replyGuestBook = async (eventId, userId, messageId, reply) => {
  const event = await Event.findOne({ _id: eventId, userId });
  if (!event) throw new Error('Événement non trouvé');

  const msg = event.guestbook.id(messageId);
  if (!msg) throw new Error('Message non trouvé');

  msg.reply = reply;
  msg.repliedAt = new Date();

  await event.save();

  // Return the updated message
  return msg.toObject();
};

// =======================
// GUESTBOOK READ
// =======================
const getGuestBook = async (eventId, userId, isSuperadmin = false) => {
  let query = { _id: eventId };
  if (!isSuperadmin) {
    query.userId = userId;
  }
  const event = await Event.findOne(query);
  if (!event) throw new Error('Événement non trouvé');
  // Sort reverse chronological
  return (event.guestbook || []).reverse(); 
};

// =======================
// ANALYTICS
// =======================
const getEventAnalytics = async (eventId, userId, isSuperadmin = false) => {
  // 1. Verify event exists and belongs to user
  let query = { _id: eventId };
  if (!isSuperadmin) {
    query.userId = userId;
  }
  const event = await Event.findOne(query);
  if (!event) throw new Error('Événement non trouvé');

  // 2. Find Analytics document
  let analytics = await Analytics.findOne({ eventId });

  // 3. If not found, create it (backfill)
  if (!analytics) {
    const [confirmed, declined, pending] = await Promise.all([
      Guest.countDocuments({ eventId, status: 'confirmed' }),
      Guest.countDocuments({ eventId, status: 'declined' }),
      Guest.countDocuments({ eventId, status: 'pending' }),
    ]);

    analytics = await Analytics.create({
      eventId,
      totalConfirmed: confirmed,
      totalDeclined: declined,
      totalPending: pending,
      lastUpdated: new Date(),
    });
  }

  const confirmedGuests = await Guest.find({ eventId, status: 'confirmed' }).select(
    'drinkPreference status',
  );
  const drinkStats = computeDrinkStats(confirmedGuests);

  const analyticsObj = analytics.toObject();
  analyticsObj.id = analyticsObj._id.toString();
  analyticsObj.preferredDrinksStats = drinkStats.preferredDrinksStats;
  analyticsObj.alcoholicDrinksStats = drinkStats.alcoholicDrinksStats;
  analyticsObj.softDrinksStats = drinkStats.softDrinksStats;
  analyticsObj.drinkCategoryStats = drinkStats.drinkCategoryStats;

  if (analyticsObj.preferredDrinksStats instanceof Map) {
    analyticsObj.preferredDrinksStats = Object.fromEntries(analyticsObj.preferredDrinksStats);
  }

  return analyticsObj;
};

// =======================
// EXPORTS
// =======================
module.exports = {
  createEvent,
  addGuestBookPublic,
  getEventsByUser,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  publishEvent,
  getPublicEventBySlug,
  getEventPublicById,
  addGuestBook,
  getGuestBook,
  getEventAnalytics,
  replyGuestBook,
};
