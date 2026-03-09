# Testing Guide - New Features

## Quick Start

### 1. Start the Development Environment

```bash
# Start all services
pnpm dev
```

This will start:
- Frontend (User): http://localhost:5173
- Admin Panel: http://localhost:3001
- API: http://localhost:8787

### 2. Test User Frontend

1. **Register a new user**:
   - Go to http://localhost:5173/register
   - Create an account
   - Login with your credentials

2. **Explore the Dashboard**:
   - Notice the modern card layout
   - Hover over cards to see animations
   - Check the stats section

3. **Apply for a Domain**:
   - Click "Apply Domain" or go to `/domains/apply`
   - Enter a subdomain prefix (e.g., "mysite")
   - Select a main domain
   - See the preview of your full domain
   - Submit the application

4. **View Your Domains**:
   - Go to "My Domains" or `/domains`
   - See your pending application
   - Notice the status badge

5. **Check Account Page**:
   - Click your avatar → Profile
   - See your account information
   - Notice the modern card design

### 3. Test Admin Panel

1. **Login as Admin**:
   - Go to http://localhost:3001/login
   - Email: `admin@example.com`
   - Password: `admin123`

2. **View Dashboard**:
   - See stats cards with gradients
   - Notice the quick action buttons
   - Check the statistics

3. **Configure Cloudflare** (Optional - requires real API token):
   - Go to "Cloudflare" page
   - Enter your Cloudflare API token
   - Click "Save API Token"
   - System will verify and load zones
   - See your available zones

4. **Approve Domains**:
   - Go to "Pending Domains"
   - Click "Approve" on a pending domain
   - **Modal will appear with options**:
     
     **Option A: Approve with DNS Creation** (if Cloudflare configured):
     - Select a Cloudflare zone
     - Choose record type (A, AAAA, CNAME, TXT)
     - Enter record content (e.g., IP address)
     - Click "Approve & Create DNS"
     - DNS record will be created automatically
     
     **Option B: Approve without DNS**:
     - Leave zone selection empty
     - Click "Approve Domain"
     - Domain approved without DNS creation

5. **Manage Users**:
   - Go to "Users" page
   - See all registered users
   - Try "Login As" feature to impersonate a user

## Testing Cloudflare Integration

### Prerequisites
- Active Cloudflare account
- At least one domain/zone in Cloudflare
- API token with Zone:Read and DNS:Edit permissions

### Steps

1. **Get API Token**:
   - Login to Cloudflare Dashboard
   - Go to My Profile → API Tokens
   - Create token with "Edit zone DNS" template
   - Copy the token

2. **Configure in Admin**:
   - Go to Admin → Cloudflare
   - Paste the token
   - Click "Save API Token"
   - Verify zones are loaded

3. **Test DNS Creation**:
   - Have a user apply for a domain
   - Go to Pending Domains as admin
   - Click Approve
   - Select the appropriate zone
   - Choose record type (A)
   - Enter an IP address (e.g., 192.0.2.1)
   - Click "Approve & Create DNS"

4. **Verify in Cloudflare**:
   - Go to Cloudflare Dashboard
   - Navigate to your zone → DNS
   - Verify the DNS record was created
   - Check the record details match

## Testing Without Cloudflare

If you don't have a Cloudflare account, you can still test:

1. **Approve without DNS**:
   - Leave zone selection empty in approval modal
   - Domain will be approved without DNS creation

2. **UI Testing**:
   - All UI improvements work without Cloudflare
   - Token configuration UI can be tested (will fail verification without valid token)
   - Zone list will be empty

## Expected Behaviors

### User Frontend
- ✅ Smooth animations on hover
- ✅ Gradient text effects
- ✅ Responsive design
- ✅ Empty states when no data
- ✅ Loading states during API calls
- ✅ Error messages when operations fail

### Admin Panel
- ✅ Stats update in real-time
- ✅ Approval modal with DNS configuration
- ✅ Zone auto-selection based on domain
- ✅ Token verification before saving
- ✅ Zone list refresh on demand
- ✅ Success/error feedback

### API
- ✅ Token verification on save
- ✅ Proper error responses
- ✅ DNS record creation in Cloudflare
- ✅ Database updates after operations
- ✅ Admin authentication required

## Common Issues

### Issue: Token verification fails
**Solution**: Ensure token has correct permissions (Zone:Read and DNS:Edit)

### Issue: Zones not loading
**Solution**: Check token is configured and has Zone:Read permission

### Issue: DNS creation fails
**Solution**: 
- Verify zone is active
- Check record content is valid
- Ensure no duplicate records exist

### Issue: Admin login fails
**Solution**: Use credentials `admin@example.com` / `admin123`

### Issue: API not responding
**Solution**: Ensure API is running on port 8787

## Testing Checklist

### User Features
- [ ] Register new account
- [ ] Login/logout
- [ ] View dashboard
- [ ] Apply for domain
- [ ] View domains list
- [ ] Delete domain
- [ ] Update account settings
- [ ] Theme switching
- [ ] Language switching

### Admin Features
- [ ] Login as admin
- [ ] View dashboard stats
- [ ] Configure Cloudflare token
- [ ] View zones list
- [ ] Approve domain with DNS
- [ ] Approve domain without DNS
- [ ] Reject domain
- [ ] View users list
- [ ] Login as user (impersonate)

### UI/UX
- [ ] Hover animations work
- [ ] Gradients display correctly
- [ ] Icons show properly
- [ ] Empty states display
- [ ] Loading states work
- [ ] Error messages show
- [ ] Modal dialogs function
- [ ] Responsive on mobile
- [ ] Theme switching works
- [ ] Language switching works

### API
- [ ] Token save endpoint works
- [ ] Token status endpoint works
- [ ] Zones list endpoint works
- [ ] DNS create endpoint works
- [ ] Domain approval with DNS works
- [ ] Domain approval without DNS works
- [ ] Domain rejection works
- [ ] Stats endpoint works

## Performance Testing

1. **Load Testing**:
   - Create multiple domain applications
   - Approve multiple domains at once
   - Check response times

2. **UI Performance**:
   - Test animations smoothness
   - Check page load times
   - Verify no layout shifts

3. **API Performance**:
   - Monitor API response times
   - Check database query performance
   - Verify Cloudflare API calls

## Next Steps

After testing, you can:

1. **Deploy to Production**:
   - Follow DEPLOYMENT.md guide
   - Configure production Cloudflare token
   - Set up production database

2. **Customize**:
   - Adjust color schemes
   - Modify domain options
   - Add custom features

3. **Monitor**:
   - Track DNS record creation
   - Monitor user registrations
   - Review approval rates

## Support

If you encounter issues:
1. Check browser console for errors
2. Review API logs in terminal
3. Verify database state
4. Check Cloudflare Dashboard
5. Review documentation files

## Success Criteria

✅ All pages load without errors
✅ UI is modern and responsive
✅ Cloudflare integration works (if configured)
✅ Domain approval creates DNS records
✅ User workflow is smooth
✅ Admin workflow is efficient
✅ No console errors
✅ Proper error handling
