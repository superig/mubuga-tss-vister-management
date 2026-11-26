/* eslint-disable no-console */
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

function argValue(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  await connectDB();

  let name = argValue('name') || process.env.ADMIN_NAME;
  let email = argValue('email') || process.env.ADMIN_EMAIL;
  let password = argValue('password') || process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    const rl = readline.createInterface({ input: stdin, output: stdout });
    name = name || (await rl.question('Administrator full name: ')).trim();
    email = email || (await rl.question('Administrator email: ')).trim();
    password = password || (await rl.question('Administrator password (min 12 characters): ')).trim();
    rl.close();
  }

  if (!name || name.length < 2) throw new Error('A full name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('A valid email address is required.');
  if (!password || password.length < 12) throw new Error('Choose a password with at least 12 characters.');
  if (/^(admin@123|password|changeme)/i.test(password)) throw new Error('That password is too easy to guess.');

  const normalizedEmail = email.toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    if (existing.role !== 'ADMIN') throw new Error('That email belongs to a non-administrator account.');
    existing.fullName = name;
    existing.password = password;
    existing.isActive = true;
    await existing.save();
    console.log(`Updated administrator account: ${normalizedEmail}`);
  } else {
    await User.create({ fullName: name, email: normalizedEmail, password, role: 'ADMIN' });
    console.log(`Created administrator account: ${normalizedEmail}`);
  }

  await disconnectDB();
  process.exit(0);
}

main().catch(async (error) => {
  console.error('Could not create administrator:', error.message);
  try {
    await disconnectDB();
  } catch {
    // ignore
  }
  process.exit(1);
});
