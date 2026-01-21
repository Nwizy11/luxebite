const express = require('express');
const router = express.Router();
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer Storage for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'luxebite/products',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @route   GET /api/products
// @desc    Get all products with advanced filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      subcategory,
      search, 
      minPrice,
      maxPrice,
      inStock,
      featured,
      tags,
      sort,
      page = 1, 
      limit = 12 
    } = req.query;
    
    let query = { isActive: true, status: { $ne: 'archived' } };
    
    // Category filter
    if (category && category !== 'All') query.category = category;
    if (subcategory) query.subcategory = subcategory;
    
    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    // Stock filter
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }
    
    // Featured filter
    if (featured === 'true') {
      query.isFeatured = true;
    }
    
    // Tags filter
    if (tags) {
      const tagArray = tags.split(',');
      query.tags = { $in: tagArray };
    }
    
    // Sorting
    let sortOptions = { createdAt: -1 }; // Default: newest first
    if (sort === 'price_asc') sortOptions = { price: 1 };
    if (sort === 'price_desc') sortOptions = { price: -1 };
    if (sort === 'name_asc') sortOptions = { name: 1 };
    if (sort === 'name_desc') sortOptions = { name: -1 };
    if (sort === 'popular') sortOptions = { salesCount: -1 };
    if (sort === 'rating') sortOptions = { 'ratings.average': -1 };

    const products = await Product.find(query)
      .select('-createdBy')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sortOptions);

    const count = await Product.countDocuments(query);

    // Add stock status to each product
    const productsWithStatus = products.map(product => {
      const productObj = product.toObject();
      productObj.stockStatus = product.isInStock() 
        ? (product.isLowStock() ? 'low' : 'in_stock')
        : 'out_of_stock';
      return productObj;
    });

    res.json({
      success: true,
      products: productsWithStatus,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
      totalProducts: count
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product with full details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Increment views count
    product.viewsCount += 1;
    await product.save();

    const productObj = product.toObject();
    productObj.stockStatus = product.isInStock() 
      ? (product.isLowStock() ? 'low' : 'in_stock')
      : 'out_of_stock';

    res.json({ success: true, product: productObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/products
// @desc    Create product with images
// @access  Private/Admin
router.post('/', protect, authorize('admin'), upload.array('images', 5), async (req, res) => {
  try {
    const productData = {
      ...req.body,
      createdBy: req.user._id
    };

    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      productData.images = req.files.map((file, index) => ({
        url: file.path,
        publicId: file.filename,
        alt: `${req.body.name} - Image ${index + 1}`,
        isMain: index === 0
      }));
    }

    // Parse variants if provided
    if (req.body.variants && typeof req.body.variants === 'string') {
      productData.variants = JSON.parse(req.body.variants);
      productData.hasVariants = true;
    }

    // Parse tags if provided
    if (req.body.tags && typeof req.body.tags === 'string') {
      productData.tags = req.body.tags.split(',').map(tag => tag.trim());
    }

    const product = await Product.create(productData);
    
    res.status(201).json({ 
      success: true, 
      product,
      message: 'Product created successfully'
    });
  } catch (error) {
    // Clean up uploaded images if product creation fails
    if (req.files) {
      for (const file of req.files) {
        await cloudinary.uploader.destroy(file.filename);
      }
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), upload.array('images', 5), async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updateData = { ...req.body };

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        url: file.path,
        publicId: file.filename,
        alt: `${req.body.name || product.name} - Image ${index + 1}`,
        isMain: index === 0 && product.images.length === 0
      }));
      
      updateData.images = [...product.images, ...newImages];
    }

    // Parse variants if provided
    if (req.body.variants && typeof req.body.variants === 'string') {
      updateData.variants = JSON.parse(req.body.variants);
    }

    // Parse tags if provided
    if (req.body.tags && typeof req.body.tags === 'string') {
      updateData.tags = req.body.tags.split(',').map(tag => tag.trim());
    }

    product = await Product.findByIdAndUpdate(
      req.params.id, 
      updateData,
      { new: true, runValidators: true }
    );

    res.json({ 
      success: true, 
      product,
      message: 'Product updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/products/:id/image/:imageId
// @desc    Delete a product image
// @access  Private/Admin
router.delete('/:id/image/:imageId', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const image = product.images.id(req.params.imageId);
    
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }

    // Delete from Cloudinary
    if (image.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    // Remove from product
    product.images.pull(req.params.imageId);
    await product.save();

    res.json({ 
      success: true, 
      message: 'Image deleted successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/products/:id/stock
// @desc    Update product stock
// @access  Private/Admin
router.put('/:id/stock', protect, authorize('admin'), async (req, res) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add' or 'subtract'
    
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (operation === 'add') {
      await product.increaseStock(quantity);
    } else if (operation === 'subtract') {
      await product.reduceStock(quantity);
    } else {
      product.stock = quantity;
      await product.save();
    }

    res.json({ 
      success: true, 
      product,
      message: 'Stock updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/low-stock/alert
// @desc    Get low stock products
// @access  Private/Admin
router.get('/alerts/low-stock', protect, authorize('admin'), async (req, res) => {
  try {
    const products = await Product.find({
      trackInventory: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      stock: { $gt: 0 }
    }).sort({ stock: 1 });

    res.json({ 
      success: true, 
      count: products.length,
      products 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/out-of-stock/list
// @desc    Get out of stock products
// @access  Private/Admin
router.get('/alerts/out-of-stock', protect, authorize('admin'), async (req, res) => {
  try {
    const products = await Product.find({
      trackInventory: true,
      stock: 0,
      allowBackorder: false
    }).sort({ updatedAt: -1 });

    res.json({ 
      success: true, 
      count: products.length,
      products 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/products/:id/toggle-featured
// @desc    Toggle featured status
// @access  Private/Admin
router.put('/:id/toggle-featured', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product.isFeatured = !product.isFeatured;
    await product.save();

    res.json({ 
      success: true, 
      product,
      message: `Product ${product.isFeatured ? 'featured' : 'unfeatured'}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product (soft delete - archive)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Soft delete - archive instead of deleting
    product.status = 'archived';
    product.isActive = false;
    await product.save();

    // Or hard delete with images cleanup:
    // for (const image of product.images) {
    //   if (image.publicId) {
    //     await cloudinary.uploader.destroy(image.publicId);
    //   }
    // }
    // await product.deleteOne();

    res.json({ 
      success: true, 
      message: 'Product archived successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/stats/dashboard
// @desc    Get product statistics for admin dashboard
// @access  Private/Admin
router.get('/stats/dashboard', protect, authorize('admin'), async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ status: { $ne: 'archived' } });
    const activeProducts = await Product.countDocuments({ status: 'active', isActive: true });
    const outOfStock = await Product.countDocuments({ stock: 0, trackInventory: true });
    const lowStock = await Product.countDocuments({
      trackInventory: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      stock: { $gt: 0 }
    });

    const topSelling = await Product.find({ status: 'active' })
      .sort({ salesCount: -1 })
      .limit(5)
      .select('name salesCount price images');

    const totalValue = await Product.aggregate([
      { $match: { status: { $ne: 'archived' } } },
      { $group: { _id: null, total: { $sum: { $multiply: ['$price', '$stock'] } } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalProducts,
        activeProducts,
        outOfStock,
        lowStock,
        inventoryValue: totalValue[0]?.total || 0,
        topSelling
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
