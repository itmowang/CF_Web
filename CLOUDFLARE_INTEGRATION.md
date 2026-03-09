# Cloudflare Integration Guide

## Overview

The Subdomain Manager now includes full Cloudflare API integration, allowing automatic DNS record creation when domain applications are approved.

## Features

✅ Secure API token storage in database
✅ Token verification before saving
✅ Automatic zone detection
✅ DNS record creation (A, AAAA, CNAME, TXT)
✅ Real-time zone listing
✅ DNS record management

## Setup Instructions

### 1. Get Cloudflare API Token

1. Log in to your Cloudflare Dashboard
2. Go to **My Profile** → **API Tokens**
3. Click **Create Token**
4. Use the **Edit zone DNS** template or create a custom token with:
   - **Permissions:**
     - Zone → Zone → Read
     - Zone → DNS → Edit
   - **Zone Resources:**
     - Include → All zones (or specific zones)
5. Copy the generated token

### 2. Configure in Admin Panel

1. Log in to the admin panel at `/admin`
2. Navigate to **Cloudflare** page
3. Paste your API token in the configuration section
4. Click **Save API Token**
5. The system will verify the token and load your zones

### 3. Approve Domains with DNS Creation

When approving a domain application:

1. Go to **Pending Domains** page
2. Click **Approve** on any pending domain
3. In the modal:
   - Select the appropriate Cloudflare zone
   - Choose record type (A, AAAA, CNAME, TXT)
   - Enter the record content (IP address, target domain, etc.)
4. Click **Approve & Create DNS**

The system will:
- Approve the domain application
- Create the DNS record in Cloudflare
- Store the record information in the database
- Link the domain to the zone

## API Endpoints

### Token Management

**Save Token**
```
POST /api/cloudflare/token
Body: { "token": "your-api-token" }
```

**Check Token Status**
```
GET /api/cloudflare/token/status
Response: { "configured": true/false }
```

### Zone Management

**List Zones**
```
GET /api/cloudflare/zones
Response: Cloudflare API response with zones
```

**Get DNS Records**
```
GET /api/cloudflare/zones/:zoneId/dns
Response: Cloudflare API response with DNS records
```

### DNS Operations

**Create DNS Record**
```
POST /api/cloudflare/dns/create
Body: {
  "zoneId": "zone-id",
  "type": "A",
  "name": "subdomain.example.com",
  "content": "192.0.2.1",
  "ttl": 3600
}
```

**Delete DNS Record**
```
DELETE /api/cloudflare/dns/:zoneId/:recordId
```

### Domain Approval with DNS

**Approve Domain**
```
POST /api/admin/domains/:id/approve
Body: {
  "zoneId": "zone-id",           // Optional
  "recordType": "A",             // Optional, default: "A"
  "recordContent": "192.0.2.1"   // Optional, default: "192.0.2.1"
}
```

If `zoneId` is provided, the system will create a DNS record automatically.
If `zoneId` is omitted, the domain will be approved without DNS creation.

## Database Schema

### Settings Table

```sql
CREATE TABLE settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

The Cloudflare API token is stored with key `cf_api_token`.

### DNS Records Table

```sql
CREATE TABLE dns_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  domain_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  ttl INTEGER DEFAULT 3600,
  cf_record_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (domain_id) REFERENCES domains(id)
);
```

## Security

- API tokens are stored securely in the database
- Tokens are verified before being saved
- All Cloudflare operations require admin authentication
- Tokens are never exposed in API responses

## Troubleshooting

### Token Not Working

1. Verify the token has correct permissions:
   - Zone → Zone → Read
   - Zone → DNS → Edit
2. Check if the token is still active in Cloudflare Dashboard
3. Try regenerating the token

### DNS Record Creation Fails

1. Ensure the zone is active in Cloudflare
2. Verify the record content is valid for the record type
3. Check if a record with the same name already exists
4. Review the error message in the browser console

### Zones Not Loading

1. Verify the API token is configured
2. Check if the token has Zone:Read permission
3. Ensure you have zones in your Cloudflare account
4. Try refreshing the zones list

## Best Practices

1. **Use API Tokens, not API Keys**: API tokens are more secure and can be scoped to specific permissions
2. **Limit Token Permissions**: Only grant the minimum required permissions (Zone:Read and DNS:Edit)
3. **Rotate Tokens Regularly**: Update your API token periodically for security
4. **Monitor DNS Changes**: Keep track of DNS records created through the system
5. **Test with Non-Production Zones**: Test the integration with a test domain first

## Future Enhancements

Potential improvements for future versions:

- [ ] Bulk domain approval with DNS creation
- [ ] DNS record editing and deletion from admin panel
- [ ] Support for more DNS record types (MX, SRV, etc.)
- [ ] DNS propagation status checking
- [ ] Automatic SSL certificate provisioning
- [ ] Zone analytics and statistics
- [ ] Webhook notifications for DNS changes
