const Invitation = require('./invitation.model');
const Guest = require('../guest/guest.model');
const Event = require('../event/event.model');
const { sendEmail } = require('../../services/email.service');

const isDuplicateKeyError = (err) =>
  Boolean(err && (err.code === 11000 || err.code === '11000'));

const alreadyInvitedResponse = (res, invitation) =>
  res.status(409).json({
    success: false,
    message: 'Cet invité a déjà une invitation pour cet événement',
    code: 'INVITATION_ALREADY_EXISTS',
    data: invitation || null,
  });

const upsertSentInvitation = async ({ guestId, eventId, method }) => {
  try {
    return await Invitation.findOneAndUpdate(
      { guestId, eventId },
      {
        $set: {
          sentAt: new Date(),
          status: 'sent',
          distributionMethod: method,
          eventId,
          guestId,
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      // Course concurrente : récupérer l'invitation existante et la mettre à jour
      return Invitation.findOneAndUpdate(
        { guestId, eventId },
        {
          sentAt: new Date(),
          status: 'sent',
          distributionMethod: method,
        },
        { new: true }
      );
    }
    throw err;
  }
};

// ==================== CRUD DE BASE ====================

// Créer une invitation
exports.createInvitation = async (req, res) => {
  try {
    const { eventId, guestId } = req.body || {};

    if (!eventId || !guestId) {
      return res.status(400).json({
        success: false,
        message: 'eventId et guestId sont requis',
      });
    }

    const existing = await Invitation.findOne({ eventId, guestId });
    if (existing) {
      return alreadyInvitedResponse(res, existing);
    }

    const invitation = await Invitation.create(req.body);
    res.status(201).json({ success: true, data: invitation });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      const existing = await Invitation.findOne({
        eventId: req.body?.eventId,
        guestId: req.body?.guestId,
      });
      return alreadyInvitedResponse(res, existing);
    }
    res.status(400).json({ success: false, message: err.message });
  }
};

// Récupérer toutes les invitations d'un événement
exports.getInvitationsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const isSuperadmin = req.user.role === 'superadmin';
    const userId = req.user.id;

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement non trouvé',
      });
    }

    const isOwner = String(event.userId) === String(userId);
    if (!isOwner && !isSuperadmin) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé. Vous n'avez pas le droit de voir les invitations de cet événement.",
      });
    }

    const invitations = await Invitation.find({ eventId }).populate('guestId');
    res.json({ success: true, data: invitations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Marquer une invitation comme envoyée
exports.markSent = async (req, res) => {
  try {
    const { id } = req.params;
    const invitation = await Invitation.findByIdAndUpdate(
      id,
      { sentAt: new Date(), status: 'sent' },
      { new: true }
    );
    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found' });
    }
    res.json({ success: true, data: invitation });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Supprimer une invitation
exports.deleteInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    await Invitation.findByIdAndDelete(id);
    res.json({ success: true, message: 'Invitation deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ==================== ENVOI INVITATIONS ====================

// Envoi à un invité
exports.sendInvitation = async (req, res) => {
  try {
    let { guestId, method, eventId } = req.body;
    console.log('sendInvitation payload:', { guestId, method, eventId });

    method = method || 'email';

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "L'ID de l'événement est requis",
      });
    }

    if (!guestId) {
      return res.status(400).json({
        success: false,
        message: "L'ID de l'invité est requis",
      });
    }

    const existing = await Invitation.findOne({ guestId, eventId });
    if (existing) {
      return alreadyInvitedResponse(res, existing);
    }

    const guest = await Guest.findById(guestId);
    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Invité introuvable',
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement introuvable',
      });
    }

    if (method === 'email') {
      if (!guest.email) {
        return res.status(400).json({
          success: false,
          message: "L'invité n'a pas d'adresse email",
        });
      }

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
      const rsvpLink = `${frontendUrl}/rsvp/${eventId}/${guestId}`;
      const { generateInvitationEmail } = require('../../utils/email-templates');

      console.log('Génération du contenu email pour', { guest: guest.name, event: event.title });
      const emailHtml = generateInvitationEmail(
        { name: guest.name, email: guest.email },
        {
          title: event.title,
          date: event.date,
          startTime: event.startTime,
          endTime: event.endTime,
          location: event.location,
          description: event.description,
          coverImage: event.coverImage,
        },
        rsvpLink
      );

      await sendEmail(guest.email, `Invitation - ${event.title}`, emailHtml, {
        recipientName: guest.name,
        eventId,
      });

      console.log(`✅ Email envoyé à ${guest.name} (${guest.email})`);
    } else if (method === 'whatsapp' || method === 'sms') {
      console.log(`📱 Invitation ${method} enregistrée pour ${guest.name} (${guest.phone})`);
    } else {
      console.log(`Simulation ${method} à ${guest.name} (${guest.phone || guest.email})`);
    }

    const invitation = await upsertSentInvitation({ guestId, eventId, method });

    res.json({
      success: true,
      message: 'Invitation envoyée avec succès',
      data: invitation,
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      const existing = await Invitation.findOne({
        guestId: req.body?.guestId,
        eventId: req.body?.eventId,
      });
      return alreadyInvitedResponse(res, existing);
    }

    console.error('❌ Erreur sendInvitation:', err);
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'envoi de l'invitation",
      error: err.message,
    });
  }
};

exports.sendBulkInvitations = async (req, res) => {
  try {
    let { guestIds, method, eventId, htmlContent, subject, customMessage } = req.body;

    method = method || 'email';

    if (!guestIds || guestIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucun invité sélectionné',
      });
    }

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "L'ID de l'événement est requis",
      });
    }

    const event = await Event.findById(eventId).populate('userId');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement introuvable',
      });
    }

    const uniqueGuestIds = [...new Set(guestIds.map((id) => String(id)))];
    const alreadyInvited = await Invitation.find({
      eventId,
      guestId: { $in: uniqueGuestIds },
    }).select('guestId');
    const alreadyInvitedSet = new Set(alreadyInvited.map((inv) => String(inv.guestId)));

    const invitations = [];
    const results = {
      total: uniqueGuestIds.length,
      sent: 0,
      failed: 0,
      skipped: 0,
      errors: [],
    };

    const { generateInvitationEmail } = require('../../utils/email-templates');
    const { getEventTypeWithArticle } = require('../../utils/eventType');
    const { htmlToPlainText } = require('../../utils/sanitizeHtml');

    const replaceVariables = (text, guest, eventDoc, rsvpLink) => {
      if (!text) return text;

      const eventDate = new Date(eventDoc.date).toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const eventTypeWithArticle = getEventTypeWithArticle(eventDoc.type);

      return String(text)
        .replace(/{{eventName}}/g, eventDoc.title || '')
        .replace(/{{eventDate}}/g, eventDate)
        .replace(/{{eventLocation}}/g, htmlToPlainText(eventDoc.location) || '')
        .replace(/{{guestName}}/g, guest.name || '')
        .replace(/{{organizerName}}/g, eventDoc.userId?.name || "L'équipe organisatrice")
        .replace(/{{rsvpLink}}/g, rsvpLink)
        .replace(/{{eventType}}/g, eventDoc.type || 'Événement')
        .replace(/{{eventTypeWithArticle}}/g, eventTypeWithArticle)
        .replace(/{{customMessage}}/g, customMessage || '');
    };

    for (const guestId of uniqueGuestIds) {
      try {
        if (alreadyInvitedSet.has(String(guestId))) {
          results.skipped++;
          results.errors.push({
            guestId,
            error: 'Cet invité a déjà une invitation pour cet événement',
            code: 'INVITATION_ALREADY_EXISTS',
          });
          continue;
        }

        const guest = await Guest.findById(guestId);
        if (!guest) {
          results.failed++;
          results.errors.push({ guestId, error: 'Invité introuvable' });
          continue;
        }

        if (method === 'email' && guest.email) {
          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
          const rsvpLink = `${frontendUrl}/rsvp/${eventId}/${guestId}`;

          let finalHtml;
          let finalSubject;

          if (htmlContent) {
            finalHtml = replaceVariables(htmlContent, guest, event, rsvpLink);
            finalSubject = subject
              ? replaceVariables(subject, guest, event, rsvpLink)
              : `Invitation - ${event.title}`;
          } else {
            finalHtml = generateInvitationEmail(
              { name: guest.name, email: guest.email },
              {
                title: event.title,
                date: event.date,
                startTime: event.startTime,
                endTime: event.endTime,
                location: event.location,
                description: event.description,
                coverImage: event.coverImage,
              },
              rsvpLink
            );
            finalSubject = `Invitation - ${event.title}`;
          }

          await sendEmail(guest.email, finalSubject, finalHtml, {
            recipientName: guest.name,
            eventId,
          });

          results.sent++;
          console.log(`✅ Email envoyé à ${guest.name} (${guest.email})`);
        } else if (method === 'email' && !guest.email) {
          results.failed++;
          results.errors.push({
            guestId,
            name: guest.name,
            error: 'Aucune adresse email',
          });
          continue;
        } else {
          console.log(`Simulation ${method} à ${guest.name} (${guest.phone || guest.email})`);
          results.sent++;
        }

        const invitation = await upsertSentInvitation({ guestId, eventId, method });
        alreadyInvitedSet.add(String(guestId));
        invitations.push(invitation);
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          results.skipped++;
          results.errors.push({
            guestId,
            error: 'Cet invité a déjà une invitation pour cet événement',
            code: 'INVITATION_ALREADY_EXISTS',
          });
          continue;
        }

        results.failed++;
        results.errors.push({
          guestId,
          error: error.message,
        });
        console.error(`❌ Erreur envoi à ${guestId}:`, error.message);
      }
    }

    res.json({
      success: true,
      message: `${results.sent} invitation(s) envoyée(s) sur ${results.total}`,
      data: {
        invitations,
        stats: results,
      },
    });
  } catch (err) {
    console.error('❌ Erreur sendBulkInvitations:', err);
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'envoi des invitations",
      error: err.message,
    });
  }
};
