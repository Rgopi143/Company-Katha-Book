# Company Katha Book - Netlify Deployment

## Build Settings
- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Node version**: 18 or higher

## Environment Variables
Set these in Netlify dashboard:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## Deployment Steps
1. Connect your GitHub repository to Netlify
2. Configure build settings above
3. Add environment variables
4. Deploy!

## Redirects
All routes are handled by React Router - see netlify.toml for configuration
