const Invitation = require('./invitation.model');

/**
 * Conserve une invitation par (eventId, guestId) avant création de l'index unique.
 * Priorité : sent > failed > pending, puis la plus récente.
 */
const statusRank = { sent: 3, failed: 2, pending: 1 };

const pickPreferred = (a, b) => {
  const rankA = statusRank[a.status] || 0;
  const rankB = statusRank[b.status] || 0;
  if (rankA !== rankB) return rankA >= rankB ? a : b;

  const sentA = a.sentAt ? new Date(a.sentAt).getTime() : 0;
  const sentB = b.sentAt ? new Date(b.sentAt).getTime() : 0;
  if (sentA !== sentB) return sentA >= sentB ? a : b;

  const updatedA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
  const updatedB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
  return updatedA >= updatedB ? a : b;
};

const dedupeInvitations = async () => {
  const duplicates = await Invitation.aggregate([
    {
      $group: {
        _id: { eventId: '$eventId', guestId: '$guestId' },
        count: { $sum: 1 },
        ids: { $push: '$_id' },
      },
    },
    { $match: { count: { $gt: 1 } } },
  ]);

  let removed = 0;

  for (const group of duplicates) {
    const docs = await Invitation.find({ _id: { $in: group.ids } });
    if (docs.length < 2) continue;

    let keep = docs[0];
    for (let i = 1; i < docs.length; i += 1) {
      keep = pickPreferred(keep, docs[i]);
    }

    const toDelete = docs.filter((doc) => String(doc._id) !== String(keep._id)).map((doc) => doc._id);
    if (toDelete.length > 0) {
      const result = await Invitation.deleteMany({ _id: { $in: toDelete } });
      removed += result.deletedCount || 0;
    }
  }

  try {
    await Invitation.syncIndexes();
  } catch (err) {
    console.error('⚠️ Impossible de synchroniser l’index unique invitations:', err.message);
  }

  if (removed > 0) {
    console.log(`✅ Invitations dédupliquées: ${removed} doublon(s) supprimé(s)`);
  }

  return { groups: duplicates.length, removed };
};

module.exports = { dedupeInvitations };
