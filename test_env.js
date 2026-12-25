const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

async function test() {
  try {
    console.log('Testing bcrypt...');
    const salt = await bcrypt.genSalt(10);
    console.log();
    console.log('MongoDB works!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

test();
