/**
 * Password Encoding Helper
 * Run this to encode your MongoDB password for the connection string
 * 
 * Usage: node encode-password.js
 */

const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔐 MongoDB Password Encoder\n');
console.log('Enter your MongoDB Atlas password:');
console.log('(Password will be hidden as you type)\n');

rl.question('Password: ', (password) => {
  if (!password) {
    console.error('❌ Password cannot be empty');
    rl.close();
    process.exit(1);
  }

  const encoded = encodeURIComponent(password);
  const username = 'Riyaranjan';
  const cluster = 'anantaaraa.c81co7l.mongodb.net';
  const database = 'anantara';
  
  const connectionString = `mongodb+srv://${username}:${encoded}@${cluster}/${database}?retryWrites=true&w=majority`;
  const maskedString = `mongodb+srv://${username}:****@${cluster}/${database}?retryWrites=true&w=majority`;

  console.log('\n✅ Encoded successfully!\n');
  console.log('📋 Add this to your .env file:\n');
  console.log(`DATABASE_URL=${connectionString}\n`);
  console.log('🔍 Masked version (for verification):');
  console.log(maskedString);
  console.log('\n💡 Copy the DATABASE_URL line above to your .env file\n');

  rl.close();
});

// Hide password input (basic attempt)
rl._writeToOutput = function _writeToOutput(stringToWrite) {
  if (stringToWrite.charCodeAt(0) !== 10 && stringToWrite.charCodeAt(0) !== 13) {
    rl.output.write('*');
  } else {
    rl.output.write(stringToWrite);
  }
};

