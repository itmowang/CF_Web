// Script to generate admin password hash
import { hashPassword } from '@subdomain-manager/utils';

async function generateAdminHash() {
  const hash = await hashPassword('admin123');
  console.log('Admin password hash:', hash);
  console.log('\nUse this in mock.ts for the admin user password field');
}

generateAdminHash();
