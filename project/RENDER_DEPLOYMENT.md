# Company Katha Book - Render Deployment

## Service Configuration
- **Service Type**: Web Service
- **Runtime**: Node
- **Build Command**: `npm run build`
- **Start Command**: `serve -s dist -l 3000`
- **Publish Directory**: `dist`

## Environment Variables
Set these in Render dashboard:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## Deployment Steps
1. Connect your GitHub repository to Render
2. Create a new Web Service
3. Configure settings above
4. Add environment variables
5. Deploy!

## Notes
- Render automatically handles HTTPS
- Custom domains can be configured in dashboard
- Auto-deploys on git push
