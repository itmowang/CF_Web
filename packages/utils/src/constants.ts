export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
} as const;

export const DOMAIN_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export const DNS_RECORD_TYPES = {
  A: 'A',
  AAAA: 'AAAA',
  CNAME: 'CNAME',
  TXT: 'TXT',
} as const;
