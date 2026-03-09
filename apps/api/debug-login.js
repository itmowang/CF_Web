// 调试登录问题
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');

async function debugLogin() {
  console.log('=== 调试登录问题 ===\n');
  
  // 连接到本地数据库
  const dbPath = path.join(__dirname, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject', '64390f2c-a439-42c0-a80c-5b9c3debfe60.sqlite');
  console.log('数据库路径:', dbPath);
  
  try {
    const db = new Database(dbPath);
    
    // 查询管理员用户
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@example.com');
    
    if (!user) {
      console.log('✗ 用户不存在！');
      return;
    }
    
    console.log('\n用户信息:');
    console.log('  ID:', user.id);
    console.log('  Username:', user.username);
    console.log('  Email:', user.email);
    console.log('  Role:', user.role);
    console.log('  Password Hash:', user.password);
    
    // 测试密码
    const testPassword = 'admin123';
    console.log('\n测试密码:', testPassword);
    
    const isValid = await bcrypt.compare(testPassword, user.password);
    console.log('密码验证结果:', isValid ? '✓ 成功' : '✗ 失败');
    
    if (!isValid) {
      console.log('\n尝试其他可能的密码哈希...');
      const possibleHashes = [
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        '$2a$10$65PiBX4hz0beuOwRg5MMI.H6H5RvDAs1v1Z1wNrSalfqWNJ7be6Vq'
      ];
      
      for (const hash of possibleHashes) {
        const result = await bcrypt.compare(testPassword, hash);
        console.log(`  ${hash}: ${result ? '✓' : '✗'}`);
      }
    }
    
    db.close();
  } catch (error) {
    console.error('错误:', error.message);
  }
}

debugLogin();
