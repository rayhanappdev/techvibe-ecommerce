const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
// 'techvibe' নামে আপনার ডাটাবেস তৈরি হবে
mongoose.connect('mongodb://127.0.0.1:27017/techvibe')
    .then(() => console.log("Connected to MongoDB ✅"))
    .catch(err => console.error("Could not connect to MongoDB ❌", err));

// Product Schema
const productSchema = new mongoose.Schema({
    name: String,
    price: Number,
    category: String,
    brand: { type: String, default: "TechVibe" },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Number, default: 0 },
    badge: String,
    badgeType: String
});

const Product = mongoose.model('Product', productSchema);

/* ============================================================
   API ROUTES
============================================================ */

// ১. সব প্রোডাক্ট গেট করা
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ২. নতুন প্রোডাক্ট অ্যাড করা (অ্যাডমিন প্যানেল থেকে)
app.post('/api/products', async (req, res) => {
    const product = new Product({
        name: req.body.name,
        price: req.body.price,
        category: req.body.category
    });

    try {
        const newProduct = await product.save();
        res.status(201).json(newProduct);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ৩. প্রোডাক্ট ডিলিট করা
app.delete('/api/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: "Product Deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Server Listen
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT} 🚀`);
});