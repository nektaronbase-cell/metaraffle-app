# Vercel Deployment Guide for METAraffle

## Option 1: Deploy via GitHub (Recommended)

1. **Push to GitHub**:
   ```bash
   cd /home/ubuntu/metaraffle-app
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

2. **Connect to Vercel**:
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Vercel will auto-detect the configuration
   - Click "Deploy"

3. **Configure Environment Variables** in Vercel dashboard:
   - `DATABASE_URL` - Your MySQL/TiDB connection string
   - `JWT_SECRET` - Session secret
   - Any other env vars from your `.env` file

4. **Get your production URL**:
   - Vercel will provide a URL like `metaraffle-app.vercel.app`
   - You can add a custom domain in Vercel settings

## Option 2: Deploy via Vercel CLI

1. **Login to Vercel**:
   ```bash
   vercel login
   ```

2. **Deploy**:
   ```bash
   cd /home/ubuntu/metaraffle-app
   vercel --prod
   ```

3. **Follow the prompts**:
   - Link to existing project or create new
   - Set up environment variables
   - Deploy

## After Deployment

Once deployed, you'll get a production URL. Update the Farcaster manifest:

1. Edit `client/public/.well-known/farcaster.json`
2. Replace all instances of the dev URL with your production URL
3. Redeploy

## Farcaster Mini App Setup

After deployment:

1. Visit https://farcaster.xyz/~/developers/mini-apps/manifest
2. Enter your production domain (e.g., `metaraffle-app.vercel.app`)
3. Generate account association signature
4. Add it to your `farcaster.json`
5. Redeploy

Your METAraffle will then be discoverable in Warpcast!
