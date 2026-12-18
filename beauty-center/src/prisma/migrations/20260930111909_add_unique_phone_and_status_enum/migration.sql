/*
  Warnings:

  - A unique constraint covering the columns `[phone_number]` on the table `Client` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `status` on the `AppointmentService` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('pending','confirmed', 'cancelled', 'completed', 'no_show');

-- AlterTable
ALTER TABLE "Appointment" ALTER COLUMN "date" SET DATA TYPE DATE;

-- AlterTable
-- AlterTable
ALTER TABLE "AppointmentService"
  ALTER COLUMN "status" TYPE "AppointmentStatus"
  USING ("status"::"AppointmentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "Client_phone_number_key" ON "Client"("phone_number");
