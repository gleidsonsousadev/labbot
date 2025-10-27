-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "PlanType" AS ENUM ('FREE', 'BASIC', 'PRO', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'CANCELED', 'PAST_DUE', 'TRIALING');

-- CreateEnum
CREATE TYPE "OrcamentoStatus" AS ENUM ('ENVIADO', 'VISUALIZADO', 'AGENDADO', 'PERDIDO');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "password" TEXT NOT NULL,
    "emailVerified" TIMESTAMP(3),
    "image" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'ADMIN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laboratories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "logo" TEXT,
    "whatsappNumber" TEXT,
    "whatsappApiKey" TEXT,
    "whatsappActive" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "laboratories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "laboratoryId" TEXT NOT NULL,
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "stripePriceId" TEXT,
    "stripeCurrentPeriodEnd" TIMESTAMP(3),
    "plan" "PlanType" NOT NULL DEFAULT 'FREE',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "monthlyQuotaUsed" INTEGER NOT NULL DEFAULT 0,
    "monthlyQuotaLimit" INTEGER NOT NULL DEFAULT 50,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exames" (
    "id" TEXT NOT NULL,
    "laboratoryId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "sinonimos" TEXT[],
    "codigoTUSS" TEXT,
    "precoNormal" DECIMAL(10,2) NOT NULL,
    "precoUrgente" DECIMAL(10,2),
    "precoConvenio" DECIMAL(10,2),
    "preparo" TEXT,
    "tempoResultado" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exames_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orcamentos" (
    "id" TEXT NOT NULL,
    "laboratoryId" TEXT NOT NULL,
    "telefoneCliente" TEXT NOT NULL,
    "nomeCliente" TEXT,
    "imagemPedido" TEXT,
    "examesDetectados" JSONB,
    "valorTotal" DECIMAL(10,2) NOT NULL,
    "descontoAplicado" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "valorFinal" DECIMAL(10,2) NOT NULL,
    "status" "OrcamentoStatus" NOT NULL DEFAULT 'ENVIADO',
    "enviadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "agendadoEm" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orcamentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orcamento_items" (
    "id" TEXT NOT NULL,
    "orcamentoId" TEXT NOT NULL,
    "exameId" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL DEFAULT 1,
    "precoUnitario" DECIMAL(10,2) NOT NULL,
    "precoTotal" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "orcamento_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "laboratories_cnpj_key" ON "laboratories"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "laboratories_userId_key" ON "laboratories"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_laboratoryId_key" ON "subscriptions"("laboratoryId");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_stripeCustomerId_key" ON "subscriptions"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_stripeSubscriptionId_key" ON "subscriptions"("stripeSubscriptionId");

-- CreateIndex
CREATE INDEX "exames_laboratoryId_idx" ON "exames"("laboratoryId");

-- CreateIndex
CREATE INDEX "exames_nome_idx" ON "exames"("nome");

-- CreateIndex
CREATE INDEX "orcamentos_laboratoryId_idx" ON "orcamentos"("laboratoryId");

-- CreateIndex
CREATE INDEX "orcamentos_telefoneCliente_idx" ON "orcamentos"("telefoneCliente");

-- CreateIndex
CREATE INDEX "orcamentos_status_idx" ON "orcamentos"("status");

-- CreateIndex
CREATE INDEX "orcamento_items_orcamentoId_idx" ON "orcamento_items"("orcamentoId");

-- CreateIndex
CREATE INDEX "orcamento_items_exameId_idx" ON "orcamento_items"("exameId");

-- AddForeignKey
ALTER TABLE "laboratories" ADD CONSTRAINT "laboratories_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_laboratoryId_fkey" FOREIGN KEY ("laboratoryId") REFERENCES "laboratories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exames" ADD CONSTRAINT "exames_laboratoryId_fkey" FOREIGN KEY ("laboratoryId") REFERENCES "laboratories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orcamentos" ADD CONSTRAINT "orcamentos_laboratoryId_fkey" FOREIGN KEY ("laboratoryId") REFERENCES "laboratories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orcamento_items" ADD CONSTRAINT "orcamento_items_orcamentoId_fkey" FOREIGN KEY ("orcamentoId") REFERENCES "orcamentos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orcamento_items" ADD CONSTRAINT "orcamento_items_exameId_fkey" FOREIGN KEY ("exameId") REFERENCES "exames"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

