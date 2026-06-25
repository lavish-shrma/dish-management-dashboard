import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const initialDishes = [
  {
    dishName: "Ligurian Pesto Lasagna",
    imageUrl: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&q=80",
    isPublished: true,
  },
  {
    dishName: "Classic Margherita Pizza",
    imageUrl: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80",
    isPublished: true,
  },
  {
    dishName: "Hyderabadi Chicken Biryani",
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    isPublished: false,
  },
  {
    dishName: "Organic Caesar Salad",
    imageUrl: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80",
    isPublished: true,
  },
  {
    dishName: "Decadent Chocolate Lava Cake",
    imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
    isPublished: false,
  }
];

async function main() {
  console.log("Cleaning up database...");
  await prisma.dish.deleteMany({});
  
  console.log("Seeding dishes...");
  for (const dish of initialDishes) {
    const created = await prisma.dish.create({
      data: dish,
    });
    console.log(`Created dish: ${created.dishName} (${created.dishId})`);
  }
  
  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
