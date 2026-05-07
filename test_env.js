const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

async function test() {
  try {
    console.log('Testing bcrypt...');
    const salt = await bcrypt.genSalt(10);
    console.log('Bcrypt works!');
    
    console.log('Testing MongoDB...');
    await mongoose.connect('mongodb+srv://satyamkum2020_db_user:k0ElKzjG8fXjenGV@cluster0.dy2e4iu.mongodb.net/?appName=Cluster0');
    console.log('MongoDB works!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

test();
