This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.














# Frontend Developer Intern Assignment: Product Customizer Tool

Welcome to your technical assignment! This project is designed to assess your **frontend development skills** using a modern and powerful tech stack. Your task is to build a fully functional, interactive web application for customizing and previewing e-commerce products in real-time.

**Assignment Deadline:** You have **48 hours** to complete and submit this assignment from the time you receive it.

You can use any AI models/service to build this — Lovable, Replit, Cursor, Windsurf, etc.

For any queries, reach out at: **+91-7700000766 (Akshay Gaur)**

---

## 1. Project Overview: The "Sneaker Studio" Customizer

Imagine you are building an e-commerce platform for customizable sneakers. Customers want to mix colors, patterns, materials, and add personal touches, seeing instant previews. Your tool will let users (or admins) design and save custom sneaker configurations with smooth, engaging interactions.

Your mission is to build a responsive web app with intuitive UI that allows users to visually customize products, preview changes live, and manage a gallery of designs.

---

## 2. Core Features (What you MUST build)

1. **User Authentication UI (Custom):**
    - Build responsive login/signup forms with validation, password masking, and error handling (e.g., email format, password strength).
    - Use JWT-based sessions (integrate with a simple mock API or local storage for persistence).
    - Protect routes: Only authenticated users should access the customizer (use Next.js middleware or client-side guards).
2. **Product Selection & Customization UI:**
    - A sidebar or tabbed panel for selecting base products (e.g., sneaker models: Air Max, Jordan).
    - Dynamic customization options: Color pickers, texture uploads/swatches, text engraving inputs, and material toggles (e.g., leather vs. canvas).
    - Real-time validation: Ensure compatible choices (e.g., no metallic text on dark backgrounds) with tooltips and error states.
3. **Live Preview Canvas:**
    - An interactive 2D preview area using layered images or CSS overlays that updates instantly as customizations change.
    - Zoom/pan controls and high-res export button for the final design.
4. **Design Gallery Management:**
    - A grid view of saved designs with CRUD: **Create** (save current preview), **Read** (load and edit), **Update** (overwrite), **Delete**.
    - Search/filter by tags (e.g., "red sneakers") and infinite scroll for larger galleries.

---

## ⭐ Bonus Feature (Optional, but highly recommended)

- **AI-Powered Suggestions:**
    
    Implement a "Get Ideas" button that uses natural language input or auto-generates suggestions.
    
    Example inputs:
    
    - *"Suggest a summer vibe for Air Max"*
    - *"Make it sporty with blue accents"*
    
    Use a free AI API (like Gemini or OpenAI) to parse inputs and auto-apply customizations (e.g., set colors, add patterns) to the preview. Include an "Apply Suggestion" confirmation modal.
    

---

## 3. Technical Stack

- **Frontend Framework:** **Next.js** with **TypeScript** and **React**
- **State Management:** **Zustand** or **React Context** (for customization state and gallery)
- **Data Fetching:** **TanStack Query** (for mock API interactions, caching designs)
- **UI Library:** **Shadcn** with **Tailwind CSS**
- **Animations/Interactions:** **Framer Motion** (for smooth transitions in previews and panels)
- **Visualization:** CSS transforms and layered images for 2D previews
- **Authentication:** JWT + bcrypt (handle on client; mock backend if needed)
- **Deployment:** **Vercel** (or any provider)
- **Version Control:** **GitHub**

For data persistence, start with mock data (JSON/local storage). Bonus: Integrate a simple API (e.g., Next.js API routes with in-memory data or Prisma + PostgreSQL).

---

## 4. Sample Data Structure (Mock API Response)

Use this schema for mock data or API responses:

**Products Array:**

```json
[
  {
    "id": "uuid-1",
    "name": "Air Max 90",
    "baseImage": "/images/airmax-base.png",
    "customizableParts": ["sole", "upper", "laces"],
    "options": {
      "colors": ["red", "blue", "black"],
      "materials": ["leather", "canvas"]
    }
  }
]

```

**Saved Designs Array:**

```json
[
  {
    "id": "uuid-1",
    "userId": "uuid-user",
    "productId": "uuid-1",
    "customizations": {
      "upper": { "color": "red", "material": "leather" },
      "text": "My Custom Kick"
    },
    "previewImage": "/images/preview-red-airmax.png",
    "tags": ["summer", "custom"],
    "created_at": "2025-10-10T10:00:00Z"
  }
]

```

**Users Array (for Auth):**

```json
[
  {
    "id": "uuid-1",
    "email": "test@example.com",
    "password": "hashed_password"
  }
]

```

---

## 5. Submission Requirements

When you are finished, please send an email containing the following:

1. **GitHub Repository Link:** Public repo with frequent commits and clear messages.
2. **Live URL:** The deployed working prototype.
3. **Test Credentials:** A test `email` and `password` to log in and evaluate.
4. **Customizer Explanation for a Kid (50 words max):** In your `README.md`, explain product customization simply.

We are excited to see what you build. Good luck!

---

## Customizer Explanation for a Kid

Imagine you have a coloring book with a picture of shoes, but instead of just coloring it with crayons, you get to pick every single color for each part - the laces, the bottom, the top, and even add your name! You can try different colors and see your shoe change instantly, then save your favorite designs to show everyone later. It's like being a shoe designer with a magic coloring book!