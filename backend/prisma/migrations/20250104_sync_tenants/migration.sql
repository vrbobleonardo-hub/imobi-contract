PRAGMA foreign_keys=OFF;

-- Garantir que tabelas antigas não travem a migração em dev
DROP TABLE IF EXISTS "Tenant";

-- Criar nova tabela Tenant com ID string (cuid) e campos jurídicos
CREATE TABLE "Tenant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "cpf" TEXT NOT NULL UNIQUE,
    "rg" TEXT,
    "profession" TEXT,
    "maritalStatus" TEXT,
    "marriageRegime" TEXT,
    "spouseName" TEXT,
    "birthDate" DATETIME,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE INDEX "Tenant_fullName_idx" ON "Tenant"("fullName");
CREATE INDEX "Tenant_email_idx" ON "Tenant"("email");

-- Ajustar Contract para tenantRecordId string e novos campos opcionais
DROP TABLE IF EXISTS "Contract";

CREATE TABLE "Contract_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "titulo" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "tenantId" TEXT,
    "tenantRecordId" TEXT,
    "property" TEXT,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "rentValue" INTEGER,
    CONSTRAINT "Contract_tenantRecordId_fkey" FOREIGN KEY ("tenantRecordId") REFERENCES "Tenant" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE "Contract_new" RENAME TO "Contract";
CREATE INDEX "Contract_tenantRecordId_idx" ON "Contract"("tenantRecordId");

PRAGMA foreign_keys=ON;
