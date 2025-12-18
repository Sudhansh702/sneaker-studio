import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:1111/postgres';
const pool = new Pool({ connectionString: databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding products...');

  // Create products
  const products = [
    {
      name: 'Air Max 90',
      baseImage: null,
      customizableParts: ['sole', 'upper', 'laces', 'back'],
    },
    {
      name: 'Jordan 1',
      baseImage: null,
      customizableParts: ['sole', 'upper', 'laces', 'back'],
    },
    {
      name: 'Nike Dunk',
      baseImage: null,
      customizableParts: ['sole', 'upper', 'laces', 'back'],
    },
    {
      name: 'Adidas Originals',
      baseImage: null,
      customizableParts: ['sole', 'upper', 'laces', 'back'],
    },
  ];

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { name: product.name }
    });

    if (!existing) {
      await prisma.product.create({
        data: product
      });
      console.log(`Created product: ${product.name}`);
    } else {
      console.log(`Product already exists: ${product.name}`);
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

