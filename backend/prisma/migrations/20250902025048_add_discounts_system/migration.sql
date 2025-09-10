/*
  Warnings:

  - You are about to drop the `Descuento` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Descuento";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "DescuentoConfig" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "productoId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "monto" REAL NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "DescuentoConfig_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DescuentoObtenido" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "productorId" INTEGER NOT NULL,
    "configId" INTEGER NOT NULL,
    "loteDeOrigenId" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',
    "canjeId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DescuentoObtenido_productorId_fkey" FOREIGN KEY ("productorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DescuentoObtenido_configId_fkey" FOREIGN KEY ("configId") REFERENCES "DescuentoConfig" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DescuentoObtenido_loteDeOrigenId_fkey" FOREIGN KEY ("loteDeOrigenId") REFERENCES "Lote" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DescuentoObtenido_canjeId_fkey" FOREIGN KEY ("canjeId") REFERENCES "Canje" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Canje" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "productorId" INTEGER NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Canje_productorId_fkey" FOREIGN KEY ("productorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "DescuentoConfig_productoId_key" ON "DescuentoConfig"("productoId");

-- CreateIndex
CREATE UNIQUE INDEX "Canje_token_key" ON "Canje"("token");
