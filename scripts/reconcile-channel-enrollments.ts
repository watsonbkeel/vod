import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { provisionEnrollmentForPaidOrder } from "../src/lib/channel-trial/enrollments";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const orders = await prisma.order.findMany({
    where: { status: "paid", offeringId: { not: null }, enrollmentStatus: { not: "enrolled" } },
    select: { id: true, merchantOrderNo: true },
    orderBy: { paidAt: "asc" },
  });
  let enrolled = 0;
  let failed = 0;
  for (const order of orders) {
    const result = await provisionEnrollmentForPaidOrder(prisma, order.id);
    if (result.error) {
      failed += 1;
      console.error(`[enrollment-reconcile] ${order.merchantOrderNo}: ${result.error}`);
    } else {
      enrolled += 1;
      console.log(`[enrollment-reconcile] ${order.merchantOrderNo}: enrolled`);
    }
  }
  console.log(JSON.stringify({ scanned: orders.length, enrolled, failed }));
}

main()
  .catch((error) => {
    console.error("[enrollment-reconcile] failed", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
