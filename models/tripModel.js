const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A trip must have a name'],
      trim: true
    },

    description: {
      type: String,
      required: [true, 'A trip must have a description']
    },

    destination: {
      type: String,
      required: [true, 'A trip must have a destination'],
      trim: true
    },

    price: {
      type: Number,
      required: [true, 'A trip must have a price'],
      min: [0, 'Price cannot be negative']
    },

    duration: {
      type: Number,
      required: [true, 'A trip must have a duration'],
      min: 1
    },

    startDate: {
      type: Date,
      required: [true, 'A trip must have a start date']
    },

    maxGroupSize: {
      type: Number,
      required: [true, 'Specify the maximum group size'],
      min: 1
    },

    image: String,

    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Trip', tripSchema);