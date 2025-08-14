import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // Upsert demo users
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: "admin123",
      role: Role.admin,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: "viewer@example.com" },
    update: {},
    create: {
      email: "viewer@example.com",
      password: "viewer123",
      role: Role.viewer,
    },
  });

  // Create some sample lists and items for the admin
  const list = await prisma.todoList.upsert({
    where: { id: "seed-list-admin" },
    update: {},
    create: {
      id: "seed-list-admin",
      title: "Admin's First List",
      userId: admin.id,
      items: {
        create: [
          { content: "Set up project", done: true },
          { content: "Invite team", done: false },
        ],
      },
    },
  });

  // One list for viewer (read-only tests)
  await prisma.todoList.upsert({
    where: { id: "seed-list-viewer" },
    update: {},
    create: {
      id: "seed-list-viewer",
      title: "Viewer's List",
      userId: viewer.id,
      items: {
        create: [
          { content: "Browse tasks", done: false },
          { content: "Cannot edit", done: false },
        ],
      },
    },
  });

  console.log({ admin, viewer, list });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



