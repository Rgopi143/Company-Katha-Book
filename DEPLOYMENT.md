# Company Katha Book - Deployment Guide

## Quick Deployment Options

### Netlify (Recommended for Static Sites)
1. Push your code to GitHub
2. Connect repository to [Netlify](https://netlify.com)
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Render (Recommended for Server-Side)
1. Push your code to GitHub
2. Connect repository to [Render](https://render.com)
3. Web Service configuration:
   - Build command: `npm run build`
   - Start command: `serve -s dist -l 3000`
   - Publish directory: `dist`
4. Add same environment variables as above

### Files Added
- `netlify.toml` - Netlify configuration
- `Procfile` - Render deployment configuration
- `NETLIFY_DEPLOYMENT.md` - Detailed Netlify steps
- `RENDER_DEPLOYMENT.md` - Detailed Render steps
- Updated `package.json` with `serve` dependency

## Environment Variables Required
Both platforms need:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## Next Steps
1. Commit these new files to git
2. Push to GitHub
3. Deploy to your preferred platform
