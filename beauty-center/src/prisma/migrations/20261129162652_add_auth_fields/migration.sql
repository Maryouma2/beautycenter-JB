/*
  Warnings:

  - You are about to drop the column `confirmation_token` on the `Appointment` table. All the data in the column will be lost.
  - The `status` column on the `Appointment` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `phone_number` on the `Client` table. All the data in the column will be lost.
  - You are about to drop the column `otp_code` on the `Owner` table. All the data in the column will be lost.
  - You are about to drop the column `otp_verified_at` on the `Owner` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `Owner` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[confirmation_token_hash]` on the table `Appointment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[cancel_token_hash]` on the table `Appointment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[owner_id,day_of_week]` on the table `OpeningHours` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Owner` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `confirmation_expires_at` to the `Appointment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `confirmation_token_hash` to the `Appointment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `Client` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `Owner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password_hash` to the `Owner` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Appointment_confirmation_token_key";

-- DropIndex
DROP INDEX "Client_phone_number_key";

-- AlterTable
ALTER TABLE "Appointment" DROP COLUMN "confirmation_token",
ADD COLUMN     "cancel_token_hash" TEXT,
ADD COLUMN     "cancelled_at" TIMESTAMP(3),
ADD COLUMN     "confirmation_expires_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "confirmation_token_hash" TEXT NOT NULL,
ADD COLUMN     "confirmed_at" TIMESTAMP(3),
DROP COLUMN "status",
ADD COLUMN     "status" "AppointmentStatus" NOT NULL DEFAULT 'pending';

-- AlterTable
ALTER TABLE "AppointmentService" ALTER COLUMN "status" SET DEFAULT 'pending';

-- AlterTable
ALTER TABLE "Client" DROP COLUMN "phone_number",
ADD COLUMN     "email" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Owner" DROP COLUMN "otp_code",
DROP COLUMN "otp_verified_at",
DROP COLUMN "phone",
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "email_verified_at" TIMESTAMP(3),
ADD COLUMN     "otp_attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "otp_code_hash" TEXT,
ADD COLUMN     "otp_purpose" TEXT,
ADD COLUMN     "password_hash" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_confirmation_token_hash_key" ON "Appointment"("confirmation_token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_cancel_token_hash_key" ON "Appointment"("cancel_token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "OpeningHours_owner_id_day_of_week_key" ON "OpeningHours"("owner_id", "day_of_week");

-- CreateIndex
CREATE UNIQUE INDEX "Owner_email_key" ON "Owner"("email");
