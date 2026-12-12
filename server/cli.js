'use strict';

const crypto = require('node:crypto');
const os = require('node:os');
const path = require('node:path');
const { createDatabase, createUser } = require('./server');

function parseArgs(args) {
  const values = {};
  for (let index = 0; index < args.length; index += 2) {
    const key = args[index];
    if (!key || !key.startsWith('--') || !args[index + 1]) throw new Error('Tham số CLI không hợp lệ.');
    values[key.slice(2)] = args[index + 1];
  }
  return values;
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command !== 'create-user') {
    throw new Error('Cách dùng: node server/cli.js create-user --email <email> --name <tên> --role <admin|lecturer|employer|student> [--student-number <MSSV>]');
  }
  const options = parseArgs(args);
  const password = crypto.randomBytes(18).toString('base64url');
  const dataDir = process.env.HUTECH_DATA_DIR || path.join(os.homedir(), '.hutech-intern-data');
  const db = createDatabase(path.join(dataDir, 'hutech.sqlite'));
  try {
    const user = createUser(db, {
      email: options.email,
      name: options.name,
      role: options.role,
      studentNumber: options['student-number'] || null,
      password
    });
    process.stdout.write(`Đã tạo ${user.role}: ${user.email}\nMật khẩu dùng một lần: ${password}\nHãy lưu mật khẩu an toàn; mật khẩu không thể xem lại.\n`);
  } finally {
    db.close();
  }
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
