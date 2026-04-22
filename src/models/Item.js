const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [1, 'Name cannot be empty'],
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Quantity cannot be negative'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: computed status field
itemSchema.virtual('status').get(function () {
  if (this.quantity > 10) return 'IN_STOCK';
  if (this.quantity >= 1) return 'LOW_STOCK';
  return 'OUT_OF_STOCK';
});

module.exports = mongoose.model('Item', itemSchema);
