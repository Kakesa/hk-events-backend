const mongoose = require('mongoose');
const slugify = require('slugify');

// ===================== GUESTBOOK =====================
const GuestbookSchema = new mongoose.Schema(
  {
    guestName: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    // Organizer reply
    reply: {
      type: String,
      trim: true,
    },
    repliedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// ===================== EVENT =====================
const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      required: true, // wedding, birthday, conference...
    },

    description: {
      type: String,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },

    startTime: String,
    endTime: String,

    location: {
      type: String,
      required: true,
      trim: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    coverImage: String,

    theme: {
      type: String,
      default: 'elegant',
    },

    primaryColor: {
      type: String,
      default: '#D4AF37', // Gold default
    },

    accentColor: {
      type: String,
      default: '#ffffff',
    },

    dressCode: {
      type: String,
      trim: true,
    },

    dressCodeNotes: {
      type: String,
      trim: true,
    },

    published: {
      type: Boolean,
      default: false,
    },

    slug: {
      type: String,
      unique: true,
      index: true,
    },

    invitationLink: String,

    seating: {
      configured: { type: Boolean, default: false },
      expectedGuestCount: { type: Number, default: 0 },
      setupMethod: {
        type: String,
        enum: ['by_table_count', 'by_capacity', 'manual', ''],
        default: '',
      },
      namingTheme: {
        type: String,
        enum: ['classic', 'fruits', 'romantic', 'plants', 'gems', ''],
        default: 'classic',
      },
      /** Per-event customizable gem library for the "Pierres précieuses" theme */
      gemLibrary: [
        {
          name: { type: String, trim: true, required: true },
          enabled: { type: Boolean, default: true },
        },
      ],
      skippedAt: Date,
    },

    guestbook: [GuestbookSchema],
  },
  { timestamps: true }
);

// ===================== SLUG & INVITATION LINK =====================
EventSchema.pre('save', async function () {
  // Générer le slug uniquement à la création
  if (!this.slug) {
    this.slug = slugify(`${this.title}-${Date.now()}`, {
      lower: true,
      strict: true,
    });
  }

  // Générer le lien d’invitation
  if (!this.invitationLink) {
    this.invitationLink = `/invite/${this.slug}`;
  }
});

// ===================== _id → id (API propre) =====================
EventSchema.set('toJSON', {
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
  },
});

module.exports = mongoose.model('Event', EventSchema);
