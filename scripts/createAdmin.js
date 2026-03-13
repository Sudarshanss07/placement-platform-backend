const mongoose = require("mongoose");
const readline = require("readline");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("../models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const name = await ask("Admin name: ");
    const email = (await ask("Admin email: ")).toLowerCase();
    const password = await ask("Admin password (min 6 chars): ");

    if (!name || !email || password.length < 6) {
      throw new Error("Invalid input. Name, email and 6+ char password required.");
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new Error("Email already exists.");
    }

    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashed, role: "admin" });
    console.log("Admin created successfully.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

main();
