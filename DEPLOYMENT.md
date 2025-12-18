# Deployment Guide for Sneaker Studio

This guide will walk you through deploying your Sneaker Studio application to Vercel and setting up a PostgreSQL database.

## Step 1: Choose a Database Hosting Service

You have several options for hosting PostgreSQL. Here are the recommended ones:

### Option 1: Vercel Postgres (Recommended - Easiest)
- **Pros**: Native Vercel integration, automatic environment variables, free tier available
- **Cons**: Limited to Vercel projects
- **Free Tier**: 256 MB storage, 60 hours compute/month
- **Link**: https://vercel.com/storage/postgres

### Option 2: Neon (Recommended for PostgreSQL)
- **Pros**: Serverless PostgreSQL, great free tier, easy to use
- **Cons**: None significant
- **Free Tier**: 0.5 GB storage, 10 branches
- **Link**: https://neon.tech

### Option 3: Supabase
- **Pros**: PostgreSQL + additional features (auth, storage), generous free tier
- **Cons**: More features than needed if you only need a database
- **Free Tier**: 500 MB database, 2 GB bandwidth
- **Link**: https://supabase.com

### Option 4: Railway
- **Pros**: Simple setup, good free tier
- **Cons**: Free tier has limitations
- **Free Tier**: $5 credit/month
- **Link**: https://railway.app

### Option 5: Render
- **Pros**: Simple PostgreSQL setup
- **Cons**: Database spins down on free tier after inactivity
- **Free Tier**: 90 days free, then spins down
- **Link**: https://render.com

**For this guide, we'll use Neon as it's the easiest for PostgreSQL.**

---

## Step 2: Set Up Neon Database

1. **Sign up for Neon**
   - Go to https://neon.tech
   - Sign up with GitHub (recommended) or email
   - Create a new project

2. **Create a Database**
   - Click "Create Project"
   - Choose a project name (e.g., "sneaker-studio")
   - Select a region close to you
   - Click "Create Project"

3. **Get Connection String**
   - After creating the project, you'll see a connection string
   - It will look like: `postgresql://user:password@host/database?sslmode=require`
   - Copy this connection string - you'll need it later
   - You can also find it in Settings > Connection Details

4. **Note the Database URL**
   - The connection string is your `DATABASE_URL`
   - Save it securely (you'll add it to Vercel later)

---

## Step 3: Prepare Your Code for Deployment

### 3.1 Create Environment Variables File Template

Create a `.env.example` file (don't commit `.env` or `.env.local`):

```bash
DATABASE_URL="your-database-connection-string"
JWT_SECRET="your-super-secret-jwt-key-here-change-this"
NODE_ENV="production"
```

### 3.2 Update Package.json Scripts (if needed)

Make sure your `package.json` has a build script:

```json
{
  "scripts": {
    "build": "next build",
    "postbuild": "prisma generate"
  }
}
```

### 3.3 Create `.vercelignore` (optional)

Create a `.vercelignore` file to exclude unnecessary files:

```
node_modules
.env
.env.local
.env*.local
*.log
.DS_Store
```

### 3.4 Verify Prisma Configuration

Ensure your `prisma/schema.prisma` is up to date and migrations are ready.

---

## Step 4: Push Code to GitHub

1. **Initialize Git** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - ready for deployment"
   ```

2. **Create a GitHub Repository**:
   - Go to https://github.com/new
   - Create a new repository
   - Don't initialize with README (you already have one)

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 5: Deploy to Vercel

### 5.1 Sign Up / Login to Vercel

1. Go to https://vercel.com
2. Sign up or log in (recommended: use GitHub)

### 5.2 Import Your Project

1. Click "Add New..." → "Project"
2. Import your GitHub repository
3. Select the repository you just pushed

### 5.3 Configure Project Settings

1. **Framework Preset**: Should auto-detect "Next.js"
2. **Root Directory**: Leave as `./` (or set if your project is in a subdirectory)
3. **Build Command**: Should be `npm run build` (auto-detected)
4. **Output Directory**: `.next` (auto-detected)
5. **Install Command**: `npm install` (auto-detected)

### 5.4 Set Environment Variables

**IMPORTANT**: Add these environment variables in Vercel before deploying:

1. Click "Environment Variables"
2. Add each variable:

   - **DATABASE_URL**
     - Value: Your Neon database connection string
     - Example: `postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require`
     - Environment: Production, Preview, Development (check all)

   - **JWT_SECRET**
     - Value: Generate a random secret (use: `openssl rand -base64 32` or https://randomkeygen.com)
     - Example: `your-super-secret-jwt-key-change-this-in-production`
     - Environment: Production, Preview, Development (check all)

   - **NODE_ENV**
     - Value: `production`
     - Environment: Production only

3. Click "Save" for each variable

### 5.5 Deploy

1. Click "Deploy"
2. Wait for the build to complete (usually 2-5 minutes)
3. You'll see the deployment URL (e.g., `your-app.vercel.app`)

---

## Step 6: Run Database Migrations

After deployment, you need to run Prisma migrations on your production database.

### Option A: Using Vercel CLI (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Link your project**:
   ```bash
   vercel link
   ```

4. **Pull environment variables**:
   ```bash
   vercel env pull .env.production
   ```

5. **Run migrations**:
   ```bash
   DATABASE_URL=$(grep DATABASE_URL .env.production | cut -d '=' -f2) npx prisma migrate deploy
   ```

### Option B: Using Neon Console (Easier)

1. Go to your Neon project dashboard
2. Click on "SQL Editor"
3. Run the SQL from your migration file manually (found in `prisma/migrations/`)
4. Or use Neon's built-in SQL editor to create tables

### Option C: Using Prisma Studio (For initial setup)

1. Set your `DATABASE_URL` environment variable locally
2. Run:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

---

## Step 7: Seed the Database

Run the seed script to populate products:

```bash
DATABASE_URL="your-production-database-url" npm run db:seed
```

Or use Vercel CLI:
```bash
vercel env pull .env.production
source .env.production
npm run db:seed
```

---

## Step 8: Test Your Deployment

1. Visit your Vercel deployment URL
2. Test the following:
   - ✅ Home page loads
   - ✅ Sign up a new user
   - ✅ Login
   - ✅ Create a custom design
   - ✅ Save a design
   - ✅ View gallery
   - ✅ Edit a saved design
   - ✅ Delete a design

---

## Step 9: Set Up Custom Domain (Optional)

1. Go to your project settings in Vercel
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

---

## Troubleshooting

### Build Fails

- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify `prisma generate` runs during build (add to `postbuild` script)

### Database Connection Issues

- Verify `DATABASE_URL` is correct in Vercel environment variables
- Check that SSL mode is enabled (`?sslmode=require`)
- Ensure your database allows connections from Vercel IPs (Neon/Railway usually do by default)

### Migrations Not Running

- Run migrations manually using one of the methods in Step 6
- Check that `prisma migrate deploy` works locally with production DATABASE_URL

### Environment Variables Not Working

- Ensure variables are set for the correct environment (Production/Preview/Development)
- Redeploy after adding new environment variables
- Check variable names match exactly (case-sensitive)

---

## Quick Reference Commands

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Link project
vercel link

# Pull environment variables
vercel env pull .env.production

# Run migrations
DATABASE_URL=$(grep DATABASE_URL .env.production | cut -d '=' -f2) npx prisma migrate deploy

# Seed database
DATABASE_URL=$(grep DATABASE_URL .env.production | cut -d '=' -f2) npm run db:seed

# Deploy
vercel --prod
```

---

## Recommended Database: Neon

**Why Neon?**
- ✅ Easy setup
- ✅ Generous free tier
- ✅ Serverless (scales automatically)
- ✅ Built-in connection pooling
- ✅ Branching (great for testing)
- ✅ No credit card required for free tier

**Setup Time**: ~5 minutes

**Free Tier Limits**:
- 0.5 GB storage
- 10 branches
- Auto-scaling compute

---

## Security Checklist

- ✅ Use strong JWT_SECRET (at least 32 characters, random)
- ✅ Never commit `.env` files to Git
- ✅ Enable SSL for database connections (`sslmode=require`)
- ✅ Use environment-specific JWT secrets
- ✅ Regularly update dependencies
- ✅ Monitor Vercel logs for errors

---

## Next Steps After Deployment

1. ✅ Test all functionality
2. ✅ Monitor Vercel logs for errors
3. ✅ Set up error tracking (optional: Sentry)
4. ✅ Configure custom domain
5. ✅ Set up CI/CD (automatic deployments on push)
6. ✅ Add monitoring/analytics

---

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Check database connection in Neon dashboard
3. Verify all environment variables are set correctly
4. Ensure migrations have been run

Good luck with your deployment! 🚀

