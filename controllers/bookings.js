const mongoose = require('mongoose');
const Booking = require('../models/bookingModel');
const Trip = require('../models/tripModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// CREATE BOOKING
exports.createBooking = catchAsync(async (req, res, next) => {
  const { tripId, numberOfGuests = 1 } = req.body;

  if (!mongoose.isValidObjectId(tripId)) {
    return next(new AppError('Invalid trip ID', 400));
  }

  if (
    !Number.isSafeInteger(numberOfGuests) ||
    numberOfGuests < 1
  ) {
    return next(
      new AppError('Provide a valid number of guests', 400)
    );
  }

  const trip = await Trip.findById(tripId);

  if (!trip) {
    return next(new AppError('Trip not found', 404));
  }

  if (trip.startDate <= new Date()) {
    return next(
      new AppError('This trip is no longer available', 400)
    );
  }

  const existingBookings = await Booking.aggregate([
    {
      $match: {
        trip: trip._id,
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: null,
        guests: { $sum: '$numberOfGuests' }
      }
    }
  ]);

  const bookedSeats = existingBookings[0]?.guests || 0;

  if (bookedSeats + numberOfGuests > trip.maxGroupSize) {
    return next(
      new AppError('Not enough available seats', 409)
    );
  }

  const booking = await Booking.create({
    user: req.user._id,
    trip: trip._id,
    numberOfGuests,
    totalPrice: trip.price * numberOfGuests
  });

  res.status(201).json({
    status: 'success',
    data: {
      booking
    }
  });
});

// GET CURRENT USER'S BOOKINGS
exports.getMyBookings = catchAsync(async (req, res, next) => {
  const bookings = await Booking.find({
    user: req.user._id
  }).sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: bookings.length,
    data: {
      bookings
    }
  });
});

// GET ALL BOOKINGS - ADMIN
exports.getAllBookings = catchAsync(async (req, res, next) => {
  const bookings = await Booking.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: bookings.length,
    data: {
      bookings
    }
  });
});

// GET SINGLE BOOKING
exports.getBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return next(new AppError('Booking not found', 404));
  }

  const isOwner =
    booking.user.toString() === req.user._id.toString();

  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return next(new AppError('Access denied', 403));
  }

  res.status(200).json({
    status: 'success',
    data: {
      booking
    }
  });
});

// CANCEL BOOKING
exports.cancelBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return next(new AppError('Booking not found', 404));
  }

  const isOwner =
    booking.user.toString() === req.user._id.toString();

  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return next(new AppError('Access denied', 403));
  }

  if (booking.status === 'cancelled') {
    return next(
      new AppError('Booking is already cancelled', 400)
    );
  }

  if (booking.paymentStatus === 'paid') {
    return next(
      new AppError(
        'Paid bookings require a refund review before cancellation',
        409
      )
    );
  }

  booking.status = 'cancelled';
  await booking.save();

  res.status(200).json({
    status: 'success',
    data: {
      booking
    }
  });
});

// CONFIRM BOOKING - ADMIN
exports.confirmBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return next(new AppError('Booking not found', 404));
  }

  if (booking.status === 'cancelled') {
    return next(
      new AppError('Cannot confirm a cancelled booking', 400)
    );
  }

  if (booking.paymentStatus !== 'paid') {
    return next(
      new AppError('Payment has not been verified', 409)
    );
  }

  booking.status = 'confirmed';
  await booking.save();

  res.status(200).json({
    status: 'success',
    data: {
      booking
    }
  });
});