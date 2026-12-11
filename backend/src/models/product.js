const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    id:          { type: Number },
    name:        { type: String, required: [true, 'Le nom est requis'], trim: true },
    description: { type: String, default: '' },
    price:       { type: Number, required: [true, 'Le prix est requis'], min: 0 },
    group:       { type: String, default: 'General' },
    category:    { type: String, required: [true, 'La catégorie est requise'] },
    image:       { type: String },
    imageUrl:    { type: String },
    stock:       { type: Number, required: true, min: 0, default: 0 }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Synchroniser image, imageUrl et group
productSchema.pre('validate', function () {
  if (!this.image && this.imageUrl) {
    this.image = this.imageUrl;
  }
  if (!this.imageUrl && this.image) {
    this.imageUrl = this.image;
  }
  if (!this.image && !this.imageUrl) {
    this.image = '/images/chemise-beige-man.png';
    this.imageUrl = this.image;
  }
  if (!this.group && this.category) {
    this.group = this.category;
  }
});

module.exports = mongoose.model('Product', productSchema);