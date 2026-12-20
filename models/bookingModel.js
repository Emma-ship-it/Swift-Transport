const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A booking must belong to a user']
    },

    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: [true, 'A booking must belong to a trip']
    },

    numberOfGuests: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0
    },

    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending'
    },

    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid'
    }
  },
  {
    timestamps: true
  }
);

bookingSchema.index({ user: 1, trip: 1 });

bookingSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'trip',
    select: 'name destination price startDate'
  });

  next();
});

module.exports = mongoose.model('Booking', bookingSchema);