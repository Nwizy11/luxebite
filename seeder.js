// ============================================
// ENHANCED seeder.js - Professional Product Data
// ============================================

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Coupon = require('./models/Coupon');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/luxebite');

// Sample users
const users = [
  {
    name: 'Admin User',
    email: 'admin@luxebite.com',
    password: 'admin123',
    role: 'admin',
    phone: '+234 800 000 0001'
  },
  {
    name: 'John Doe',
    email: 'user@example.com',
    password: 'user123',
    role: 'customer',
    address: {
      street: '123 Main Street',
      city: 'Lagos',
      state: 'Lagos State',
      zipCode: '100001'
    },
    phone: '+234 801 234 5678'
  }
];

// Enhanced products with SKUs, variants, and proper inventory
const products = [
  {
    name: 'Spring Rolls (10pcs)',
    slug: 'spring-rolls-10pcs',
    description: 'Crispy spring rolls filled with fresh vegetables and seasoned to perfection. Our signature appetizer, perfect for parties and events. Made fresh daily with premium ingredients.',
    shortDescription: 'Crispy vegetable spring rolls - party favorite',
    price: 3500,
    compareAtPrice: 4000,
    category: 'Small Chops',
    subcategory: 'Asian Fusion',
    tags: ['vegetarian', 'party', 'crispy', 'popular'],
    sku: 'SPR-10PC-001',
    stock: 50,
    lowStockThreshold: 10,
    trackInventory: true,
    allowBackorder: false,
    status: 'active',
    isActive: true,
    isFeatured: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Spring+Rolls',
        alt: 'Fresh Spring Rolls',
        isMain: true
      }
    ],
    weight: 400,
    ingredients: 'Cabbage, carrots, glass noodles, soy sauce, spring roll wrappers',
    allergens: ['gluten', 'soy'],
    preparationTime: '15 minutes',
    shelfLife: '2 days refrigerated',
    metaTitle: 'Fresh Spring Rolls - Luxebite',
    metaDescription: 'Delicious crispy spring rolls delivered fresh to your doorstep',
    requiresShipping: true
  },
  {
    name: 'Chicken Samosa',
    slug: 'chicken-samosa',
    description: 'Spiced chicken wrapped in crispy golden pastry. A crowd favorite at any gathering. Available in multiple pack sizes.',
    shortDescription: 'Spiced chicken in crispy pastry',
    price: 4000,
    compareAtPrice: 4500,
    category: 'Small Chops',
    tags: ['chicken', 'party', 'crispy'],
    sku: 'SAM-BASE',
    stock: 70,
    lowStockThreshold: 15,
    hasVariants: true,
    variants: [
      {
        sku: 'SAM-6PC-001',
        name: '6 Pieces',
        price: 2500,
        stock: 30,
        lowStockThreshold: 5,
        attributes: { pieces: 6 },
        isActive: true
      },
      {
        sku: 'SAM-12PC-001',
        name: '12 Pieces',
        price: 4000,
        stock: 25,
        lowStockThreshold: 5,
        attributes: { pieces: 12 },
        isActive: true
      },
      {
        sku: 'SAM-24PC-001',
        name: '24 Pieces (Party Pack)',
        price: 7500,
        stock: 15,
        lowStockThreshold: 3,
        attributes: { pieces: 24 },
        isActive: true
      }
    ],
    trackInventory: true,
    status: 'active',
    isActive: true,
    isFeatured: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Chicken+Samosa',
        alt: 'Chicken Samosa',
        isMain: true
      }
    ],
    ingredients: 'Chicken, onions, spices, samosa wrappers',
    allergens: ['gluten'],
    preparationTime: '20 minutes',
    weight: 600
  },
  {
    name: 'Puff Puff (20pcs)',
    slug: 'puff-puff-20pcs',
    description: 'Sweet, fluffy fried dough balls - a Nigerian favorite. Great for breakfast or snacks. Freshly made and soft.',
    shortDescription: 'Sweet fluffy fried dough - Nigerian favorite',
    price: 2000,
    category: 'Snacks',
    tags: ['sweet', 'traditional', 'breakfast'],
    sku: 'PUF-20PC-001',
    stock: 60,
    lowStockThreshold: 15,
    trackInventory: true,
    status: 'active',
    isActive: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Puff+Puff',
        alt: 'Fresh Puff Puff',
        isMain: true
      }
    ],
    weight: 300,
    shelfLife: '1 day'
  },
  {
    name: 'Meat Pie',
    slug: 'meat-pie',
    description: 'Savory meat-filled pastry with a flaky crust. Made fresh daily with premium minced meat and vegetables.',
    shortDescription: 'Savory meat pastry with flaky crust',
    price: 3000,
    category: 'Snacks',
    tags: ['savory', 'meat', 'popular'],
    sku: 'MP-BASE',
    stock: 35,
    lowStockThreshold: 10,
    hasVariants: true,
    variants: [
      {
        sku: 'MP-6PC-001',
        name: '6 Pieces',
        price: 3000,
        stock: 20,
        lowStockThreshold: 5,
        attributes: { pieces: 6 },
        isActive: true
      },
      {
        sku: 'MP-12PC-001',
        name: '12 Pieces',
        price: 5500,
        stock: 15,
        lowStockThreshold: 3,
        attributes: { pieces: 12 },
        isActive: true
      }
    ],
    trackInventory: true,
    status: 'active',
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Meat+Pie',
        alt: 'Meat Pie',
        isMain: true
      }
    ],
    ingredients: 'Minced beef, potatoes, carrots, pastry dough',
    weight: 500
  },
  {
    name: 'Chin Chin',
    slug: 'chin-chin',
    description: 'Crunchy, sweet fried snack perfect for parties. Can be stored for weeks. Available in different pack sizes.',
    shortDescription: 'Crunchy sweet snack for parties',
    price: 2500,
    category: 'Snacks',
    tags: ['sweet', 'crunchy', 'party'],
    sku: 'CHN-BASE',
    stock: 45,
    lowStockThreshold: 10,
    hasVariants: true,
    variants: [
      {
        sku: 'CHN-250G-001',
        name: '250g Pack',
        price: 1500,
        stock: 25,
        attributes: { weight: '250g' },
        isActive: true
      },
      {
        sku: 'CHN-500G-001',
        name: '500g Pack',
        price: 2500,
        stock: 20,
        attributes: { weight: '500g' },
        isActive: true
      }
    ],
    trackInventory: true,
    status: 'active',
    isActive: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Chin+Chin',
        alt: 'Chin Chin Snack',
        isMain: true
      }
    ],
    shelfLife: '3 weeks in airtight container',
    weight: 500
  },
  {
    name: 'Peppered Gizzard',
    slug: 'peppered-gizzard',
    description: 'Spicy grilled gizzard with bell peppers and onions. A spicy delight perfect for those who love heat!',
    shortDescription: 'Spicy grilled gizzard - hot & delicious',
    price: 5000,
    category: 'Small Chops',
    tags: ['spicy', 'grilled', 'meat', 'hot'],
    sku: 'PGZ-001',
    stock: 25,
    lowStockThreshold: 8,
    trackInventory: true,
    status: 'active',
    isActive: true,
    isFeatured: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Peppered+Gizzard',
        alt: 'Peppered Gizzard',
        isMain: true
      }
    ],
    weight: 400,
    shelfLife: '2 days refrigerated'
  },
  {
    name: 'Chicken Wings',
    slug: 'chicken-wings',
    description: 'Crispy chicken wings with our special sauce. Finger-licking good! Available in mild or spicy.',
    shortDescription: 'Crispy wings with special sauce',
    price: 4500,
    compareAtPrice: 5000,
    category: 'Small Chops',
    tags: ['chicken', 'wings', 'crispy'],
    sku: 'CW-BASE',
    stock: 30,
    lowStockThreshold: 10,
    hasVariants: true,
    variants: [
      {
        sku: 'CW-6PC-MILD',
        name: '6 Pieces - Mild',
        price: 2800,
        stock: 15,
        attributes: { pieces: 6, spice: 'mild' },
        isActive: true
      },
      {
        sku: 'CW-6PC-SPICY',
        name: '6 Pieces - Spicy',
        price: 2800,
        stock: 15,
        attributes: { pieces: 6, spice: 'spicy' },
        isActive: true
      },
      {
        sku: 'CW-12PC-MILD',
        name: '12 Pieces - Mild',
        price: 4500,
        stock: 10,
        attributes: { pieces: 12, spice: 'mild' },
        isActive: true
      },
      {
        sku: 'CW-12PC-SPICY',
        name: '12 Pieces - Spicy',
        price: 4500,
        stock: 10,
        attributes: { pieces: 12, spice: 'spicy' },
        isActive: true
      }
    ],
    trackInventory: true,
    status: 'active',
    isActive: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Chicken+Wings',
        alt: 'Chicken Wings',
        isMain: true
      }
    ],
    weight: 500
  },
  {
    name: 'Fish Rolls',
    slug: 'fish-rolls',
    description: 'Delicious fish wrapped in dough and deep fried to perfection. A seafood lover\'s delight.',
    shortDescription: 'Fried fish rolls - seafood delight',
    price: 3800,
    category: 'Small Chops',
    tags: ['fish', 'seafood', 'fried'],
    sku: 'FR-10PC-001',
    stock: 28,
    lowStockThreshold: 8,
    trackInventory: true,
    status: 'active',
    isActive: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Fish+Rolls',
        alt: 'Fish Rolls',
        isMain: true
      }
    ],
    allergens: ['fish', 'gluten'],
    weight: 450
  },
  {
    name: 'Scotch Eggs',
    slug: 'scotch-eggs',
    description: 'Hard-boiled eggs wrapped in seasoned meat and breadcrumbs, then fried to golden perfection.',
    shortDescription: 'Egg wrapped in meat - classic favorite',
    price: 3200,
    category: 'Small Chops',
    tags: ['egg', 'meat', 'protein'],
    sku: 'SE-6PC-001',
    stock: 32,
    lowStockThreshold: 10,
    trackInventory: true,
    status: 'active',
    isActive: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Scotch+Eggs',
        alt: 'Scotch Eggs',
        isMain: true
      }
    ],
    allergens: ['egg', 'gluten'],
    weight: 480
  },
  {
    name: 'Special Party Package',
    slug: 'special-party-package',
    description: 'Complete party package with assorted small chops. Perfect for 20-30 guests. Includes spring rolls, samosas, chicken wings, and puff puff.',
    shortDescription: 'Complete assorted party package',
    price: 25000,
    compareAtPrice: 30000,
    category: 'Packages',
    tags: ['party', 'assorted', 'bulk', 'special'],
    sku: 'PKG-PARTY-001',
    stock: 5,
    lowStockThreshold: 2,
    trackInventory: true,
    allowBackorder: true,
    status: 'active',
    isActive: true,
    isFeatured: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Party+Package',
        alt: 'Party Package',
        isMain: true
      }
    ],
    weight: 3000,
    preparationTime: '24 hours notice required'
  },
  {
    name: 'Out of Stock Test Product',
    slug: 'out-of-stock-test',
    description: 'This product is intentionally out of stock for testing purposes.',
    shortDescription: 'Test product - sold out',
    price: 1000,
    category: 'Snacks',
    tags: ['test'],
    sku: 'TEST-OOS-001',
    stock: 0,
    lowStockThreshold: 5,
    trackInventory: true,
    allowBackorder: false,
    status: 'out_of_stock',
    isActive: true,
    isFeatured: false,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Sold+Out',
        alt: 'Sold Out Product',
        isMain: true
      }
    ]
  },
  {
    name: 'Low Stock Test Product',
    slug: 'low-stock-test',
    description: 'This product has low stock for testing purposes.',
    shortDescription: 'Test product - low stock',
    price: 1500,
    category: 'Snacks',
    tags: ['test'],
    sku: 'TEST-LOW-001',
    stock: 3,
    lowStockThreshold: 5,
    trackInventory: true,
    status: 'active',
    isActive: true,
    images: [
      {
        url: 'https://via.placeholder.com/500x500?text=Low+Stock',
        alt: 'Low Stock Product',
        isMain: true
      }
    ]
  }
];

// Sample coupons
const coupons = [
  {
    code: 'WELCOME20',
    discountType: 'percentage',
    discountValue: 20,
    minPurchase: 5000,
    maxDiscount: 2000,
    usageLimit: 100,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    isActive: true
  },
  {
    code: 'SAVE1000',
    discountType: 'fixed',
    discountValue: 1000,
    minPurchase: 10000,
    usageLimit: 50,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    isActive: true
  },
  {
    code: 'FIRSTORDER',
    discountType: 'percentage',
    discountValue: 15,
    minPurchase: 3000,
    maxDiscount: 1500,
    usageLimit: 200,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    isActive: true
  },
  {
    code: 'PARTY50',
    discountType: 'percentage',
    discountValue: 10,
    minPurchase: 20000,
    maxDiscount: 5000,
    usageLimit: 20,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    isActive: true
  }
];

const importData = async () => {
  try {
    await Order.deleteMany();
    await Coupon.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('🗑️  Existing data deleted\n');

    // Hash passwords
    for (let user of users) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }

    const createdUsers = await User.insertMany(users);
    console.log(`✅ ${createdUsers.length} users created`);

    // Add createdBy to products
    const adminUser = createdUsers.find(u => u.role === 'admin');
    products.forEach(p => p.createdBy = adminUser._id);

    const createdProducts = await Product.insertMany(products);
    console.log(`✅ ${createdProducts.length} products created`);

    const createdCoupons = await Coupon.insertMany(coupons);
    console.log(`✅ ${createdCoupons.length} coupons created`);

    console.log('\n========================================');
    console.log('🎉 DATA IMPORT SUCCESSFUL!');
    console.log('========================================\n');
    
    console.log('📧 Test Accounts:');
    console.log('   Admin: admin@luxebite.com / admin123');
    console.log('   User:  user@example.com / user123\n');
    
    console.log('🎟️  Test Coupons:');
    console.log('   WELCOME20  - 20% off (min ₦5,000)');
    console.log('   SAVE1000   - ₦1,000 off (min ₦10,000)');
    console.log('   FIRSTORDER - 15% off (min ₦3,000)');
    console.log('   PARTY50    - 10% off (min ₦20,000)\n');
    
    console.log('📦 Product Summary:');
    console.log(`   Total Products: ${createdProducts.length}`);
    console.log(`   Featured Products: ${createdProducts.filter(p => p.isFeatured).length}`);
    console.log(`   Products with Variants: ${createdProducts.filter(p => p.hasVariants).length}`);
    console.log(`   Out of Stock: ${createdProducts.filter(p => p.stock === 0).length}`);
    console.log(`   Low Stock: ${createdProducts.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold).length}`);
    console.log('========================================\n');

    process.exit();
  } catch (error) {
    console.error('❌ Error importing data:', error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Coupon.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('✅ Data destroyed successfully!');
    process.exit();
  } catch (error) {
    console.error('❌ Error destroying data:', error);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}