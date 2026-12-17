import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD before seeding an administrator."
    );
  }
  if (!/^.{1,254}@.{1,253}\.[A-Za-z]{2,}$/.test(email)) {
    throw new Error("ADMIN_BOOTSTRAP_EMAIL is invalid.");
  }
  if (password.length < 16) {
    throw new Error(
      "ADMIN_BOOTSTRAP_PASSWORD must contain at least 16 characters."
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);


  const admin = await prisma.user.upsert({

    where: { email },


    update: {

      name: "Administrator",

      password: hashedPassword,

      role: "ADMIN",

    },


    create: {

      name: "Administrator",

      email,

      password: hashedPassword,

      role: "ADMIN",

    },

  });


  console.log(
    "Admin created:",
    admin.email
  );

}


main()

  .catch((error) => {

    console.error(error);

    process.exit(1);

  })

  .finally(async () => {

    await prisma.$disconnect();

  });