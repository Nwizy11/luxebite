const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  compareAtPrice: {
    type: Number, // Original price for showing discounts
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  attributes: {
    size: String,
    color: String,
    weight: String,
    pieces: Number
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a product name'],
    trim: true,
    maxlength: 200
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    maxlength: 2000
  },
  shortDescription: {
    type: String,
    maxlength: 500
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: 0
  },
  compareAtPrice: {
    type: Number,
    min: 0
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    enum: ['Small Chops', 'Snacks', 'Drinks', 'Packages', 'Special']
  },
  subcategory: String,
  tags: [String],
  
  // Image Management
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isMain: {
      type: Boolean,
      default: false
    },
    publicId: String // For Cloudinary
  }],
  
  // SKU and Variants
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  hasVariants: {
    type: Boolean,
    default: false
  },
  variants: [variantSchema],
  
  // Inventory Management
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  trackInventory: {
    type: Boolean,
    default: true
  },
  allowBackorder: {
    type: Boolean,
    default: false
  },
  
  // Product Status
  status: {
    type: String,
    enum: ['draft', 'active', 'archived', 'out_of_stock'],
    default: 'active'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  
  // Ratings & Reviews
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  
  // Sales Tracking
  salesCount: {
    type: Number,
    default: 0
  },
  viewsCount: {
    type: Number,
    default: 0
  },
  
  // SEO
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],
  
  // Shipping
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number
  },
  requiresShipping: {
    type: Boolean,
    default: true
  },
  
  // Additional Info
  ingredients: String,
  allergens: [String],
  nutritionalInfo: String,
  preparationTime: String,
  shelfLife: String,
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// Generate slug from name
productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  this.updatedAt = Date.now();
  
  // Auto-set status based on stock
  if (this.trackInventory && this.stock === 0 && !this.allowBackorder) {
    this.status = 'out_of_stock';
  }
  
  next();
});

// Check if product is low on stock
productSchema.methods.isLowStock = function() {
  return this.stock <= this.lowStockThreshold && this.stock > 0;
};

// Check if product is in stock
productSchema.methods.isInStock = function() {
  if (!this.trackInventory) return true;
  return this.stock > 0 || this.allowBackorder;
};

// Reduce stock
productSchema.methods.reduceStock = async function(quantity) {
  if (this.trackInventory) {
    this.stock -= quantity;
    this.salesCount += quantity;
    if (this.stock === 0 && !this.allowBackorder) {
      this.status = 'out_of_stock';
    }
    await this.save();
  }
};

// Increase stock
productSchema.methods.increaseStock = async function(quantity) {
  if (this.trackInventory) {
    this.stock += quantity;
    if (this.stock > 0) {
      this.status = 'active';
    }
    await this.save();
  }
};

module.exports = mongoose.model('Product', productSchema);

