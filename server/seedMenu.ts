import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Category, { ICategory } from './src/modules/category/category.model'
import MenuItem from './src/modules/menu/menuItem.model'

dotenv.config()

const categoryNames = [
  "Pizza", "Burger", "Rice", "Curry", "South Indian", "North Indian",
  "Snacks", "Chinese", "Bread", "Dessert", "Beverage", "Starter", "Italian", "Special"
]

const baseFoods = [
  { name: "Margherita Pizza", category: "Pizza", price: 299, description: "Classic cheese pizza with fresh basil" },
  { name: "Veggie Burger", category: "Burger", price: 199, description: "Loaded with fresh vegetables and sauces" },
  { name: "Chicken Biryani", category: "Rice", price: 349, description: "Aromatic biryani with chicken and spices" },
  { name: "Paneer Butter Masala", category: "Curry", price: 279, description: "Creamy paneer curry with butter and spices" },
  { name: "Masala Dosa", category: "South Indian", price: 149, description: "Crispy dosa stuffed with masala potato" },
  { name: "Chole Bhature", category: "North Indian", price: 159, description: "Spicy chickpeas served with bhature" },
  { name: "Samosa", category: "Snacks", price: 49, description: "Crispy fried samosa stuffed with potato" },
  { name: "Spring Rolls", category: "Chinese", price: 99, description: "Crispy rolls filled with veggies" },
  { name: "Hakka Noodles", category: "Chinese", price: 189, description: "Stir fried noodles with sauces" },
  { name: "Fried Rice", category: "Chinese", price: 179, description: "Veg fried rice with soy sauce" },
  { name: "Butter Naan", category: "Bread", price: 49, description: "Soft naan with butter" },
  { name: "Gulab Jamun", category: "Dessert", price: 79, description: "Sweet fried balls in sugar syrup" },
  { name: "Ice Cream", category: "Dessert", price: 99, description: "Creamy ice cream scoop" },
  { name: "Brownie", category: "Dessert", price: 129, description: "Chocolate brownie with nuts" },
  { name: "Cold Coffee", category: "Beverage", price: 149, description: "Iced coffee with cream" },
  { name: "Mango Shake", category: "Beverage", price: 129, description: "Refreshing mango shake" },
  { name: "Chicken Tikka", category: "Starter", price: 249, description: "Smoky grilled chicken tikka" },
  { name: "Fish Fry", category: "Starter", price: 299, description: "Crispy fried fish with spices" },
  { name: "Pasta Alfredo", category: "Italian", price: 229, description: "Creamy white sauce pasta" },
  { name: "Pasta Arrabiata", category: "Italian", price: 219, description: "Spicy red sauce pasta" },
]

// ✅ Repeat the 20 items (e.g., 5 times = 100 total)
const repeatCount = 5
const foods = Array.from({ length: repeatCount })
  .flatMap(() => baseFoods)

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/restaurant')
    console.log("✅ MongoDB connected")

    // Categories
    const categoryMap: Record<string, mongoose.Types.ObjectId> = {}
    for (const name of categoryNames) {
      const cat = await Category.findOneAndUpdate(
        { name },
        { name },
        { new: true, upsert: true }
      ) as ICategory & { _id: mongoose.Types.ObjectId }
      categoryMap[name] = cat._id
    }
    console.log("✅ Categories ready")

    // Clear old items
    await MenuItem.deleteMany({})
    console.log("🗑️ Old menu items removed")

    // Insert items
    const items = foods.map(f => ({
      name: f.name,
      description: f.description,
      price: f.price,
      imageUrl: `/images/${f.name.replace(/\s+/g, '-').toLowerCase()}.jpeg`, // ✅ consistent image name
      category: categoryMap[f.category],
      isAvailable: true,
    }))

    await MenuItem.insertMany(items)
    console.log(`✅ Inserted ${items.length} menu items`)

    // Show inserted image paths
    console.log("🖼️ Sample image paths:")
    items.slice(0, 20).forEach(item => {
      console.log(`${item.name} -> ${item.imageUrl}`)
    })

    process.exit(0)
  } catch (err) {
    console.error("❌ Seed error:", err)
    process.exit(1)
  }
}

seed()
