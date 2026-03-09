// Mock database for development
interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  role: string;
  created_at: string;
}

interface Domain {
  id: number;
  user_id: number;
  domain: string;
  status: string;
  zone_id: string | null;
  created_at: string;
}

interface DnsRecord {
  id: number;
  domain_id: number;
  type: string;
  name: string;
  content: string;
  ttl: number;
  cf_record_id: string | null;
  created_at: string;
}

class MockDatabase {
  private users: User[] = [];
  private domains: Domain[] = [];
  private dnsRecords: DnsRecord[] = [];
  private userIdCounter = 1;
  private domainIdCounter = 1;
  private dnsRecordIdCounter = 1;

  constructor() {
    // Add default admin user (password: admin123)
    this.users.push({
      id: this.userIdCounter++,
      username: 'admin',
      email: 'admin@example.com',
      password: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // admin123
      role: 'admin',
      created_at: new Date().toISOString(),
    });
  }

  // User operations
  async createUser(username: string, email: string, password: string, role: string = 'user') {
    const user: User = {
      id: this.userIdCounter++,
      username,
      email,
      password,
      role,
      created_at: new Date().toISOString(),
    };
    this.users.push(user);
    return { meta: { last_row_id: user.id } };
  }

  async findUserByEmail(email: string) {
    return this.users.find(u => u.email === email) || null;
  }

  async findUserByUsername(username: string) {
    return this.users.find(u => u.username === username) || null;
  }

  async findUserById(id: number) {
    return this.users.find(u => u.id === id) || null;
  }

  async getAllUsers() {
    return this.users.map(({ password, ...user }) => user);
  }

  async getUserCount() {
    return this.users.length;
  }

  // Domain operations
  async createDomain(userId: number, domain: string) {
    const newDomain: Domain = {
      id: this.domainIdCounter++,
      user_id: userId,
      domain,
      status: 'pending',
      zone_id: null,
      created_at: new Date().toISOString(),
    };
    this.domains.push(newDomain);
    return { meta: { last_row_id: newDomain.id } };
  }

  async findDomainByName(domain: string) {
    return this.domains.find(d => d.domain === domain) || null;
  }

  async findDomainById(id: number) {
    return this.domains.find(d => d.id === id) || null;
  }

  async getDomainsByUserId(userId: number) {
    return this.domains.filter(d => d.user_id === userId);
  }

  async getPendingDomains() {
    return this.domains
      .filter(d => d.status === 'pending')
      .map(d => {
        const user = this.users.find(u => u.id === d.user_id);
        return {
          ...d,
          username: user?.username,
          email: user?.email,
        };
      });
  }

  async updateDomainStatus(id: number, status: string) {
    const domain = this.domains.find(d => d.id === id);
    if (domain) {
      domain.status = status;
    }
  }

  async deleteDomain(id: number) {
    const index = this.domains.findIndex(d => d.id === id);
    if (index > -1) {
      this.domains.splice(index, 1);
    }
  }

  async getDomainCount() {
    return this.domains.length;
  }

  async getPendingCount() {
    return this.domains.filter(d => d.status === 'pending').length;
  }

  // DNS Record operations
  async createDnsRecord(domainId: number, type: string, name: string, content: string, ttl: number = 3600) {
    const record: DnsRecord = {
      id: this.dnsRecordIdCounter++,
      domain_id: domainId,
      type,
      name,
      content,
      ttl,
      cf_record_id: null,
      created_at: new Date().toISOString(),
    };
    this.dnsRecords.push(record);
    return { meta: { last_row_id: record.id } };
  }

  async getDnsRecordsByDomainId(domainId: number) {
    return this.dnsRecords.filter(r => r.domain_id === domainId);
  }
}

export const mockDb = new MockDatabase();
