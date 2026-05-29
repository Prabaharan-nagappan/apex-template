import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const author = await prisma.user.upsert({
    where: { email: 'team@apex.dev' },
    update: {},
    create: { email: 'team@apex.dev', name: 'Apex Team', role: 'ADMIN' },
  });

  await prisma.post.upsert({
    where: { slug: 'hello-world' },
    update: {},
    create: {
      slug: 'hello-world',
      title: 'Hello, World',
      excerpt: 'The first seeded post.',
      body: 'Seeded content body.',
      published: true,
      publishedAt: new Date(),
      authorId: author.id,
    },
  });

  console.warn('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
