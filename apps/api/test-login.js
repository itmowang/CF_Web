// 测试登录功能
const bcrypt = require('bcryptjs');

async function testLogin() {
  const password = 'admin123';
  const hash = '$2a$10$65PiBX4hz0beuOwRg5MMI.H6H5RvDAs1v1Z1wNrSalfqWNJ7be6Vq';
  
  console.log('Testing password verification...');
  console.log('Password:', password);
  console.log('Hash:', hash);
  
  const isValid = await bcrypt.compare(password, hash);
  console.log('Is valid:', isValid);
  
  if (isValid) {
    console.log('\n✓ Password verification successful!');
    console.log('You can now login with:');
    console.log('  Email: admin@example.com');
    console.log('  Password: admin123');
  } else {
    console.log('\n✗ Password verification failed!');
  }
}

testLogin();
