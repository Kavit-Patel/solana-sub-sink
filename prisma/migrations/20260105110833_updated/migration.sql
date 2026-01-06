-- CreateTable
CREATE TABLE "tokens" (
    "id" TEXT NOT NULL,
    "pooladdress" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,
    "glimitpercent" TEXT,
    "glimitperiod" TEXT,
    "wlimitpercent" TEXT,
    "wlimitperiod" TEXT,
    "createdat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastfetchedat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buys" (
    "id" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "stableamountin" BIGINT NOT NULL,
    "tokenamountout" BIGINT NOT NULL,
    "blocknumber" BIGINT,
    "blocktimestamp" BIGINT,
    "logindex" INTEGER,
    "newprice" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "buys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sells" (
    "id" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "stableamountout" BIGINT NOT NULL,
    "tokenamountin" BIGINT NOT NULL,
    "blocknumber" BIGINT,
    "blocktimestamp" BIGINT,
    "logindex" INTEGER,
    "newprice" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "sells_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tokenholders" (
    "address" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "balance" DECIMAL(40,0) NOT NULL DEFAULT 0,
    "lastupdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "logindex" INTEGER,

    CONSTRAINT "tokenholders_pkey" PRIMARY KEY ("address","token")
);

-- CreateTable
CREATE TABLE "cursors" (
    "id" TEXT NOT NULL,
    "cursor" TEXT NOT NULL,
    "block_num" BIGINT,
    "block_id" TEXT,

    CONSTRAINT "cursors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pool_created_events" (
    "trxhash" TEXT NOT NULL,
    "ordinal" BIGINT NOT NULL,
    "pool" TEXT NOT NULL,
    "projectmint" TEXT NOT NULL,
    "creator" TEXT NOT NULL,
    "pairtoken" TEXT NOT NULL,
    "startprice" BIGINT NOT NULL,
    "endprice" BIGINT NOT NULL,
    "requireraiseusd" BIGINT NOT NULL,
    "haswalletlimits" BOOLEAN NOT NULL,
    "useraydium" BOOLEAN NOT NULL,
    "createdat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pool_created_events_pkey" PRIMARY KEY ("trxhash","ordinal")
);

-- CreateTable
CREATE TABLE "token_bought_events" (
    "trxhash" TEXT NOT NULL,
    "ordinal" BIGINT NOT NULL,
    "pool" TEXT NOT NULL,
    "buyer" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "stableamountin" BIGINT NOT NULL,
    "projecttokensout" BIGINT NOT NULL,
    "islocked" BOOLEAN NOT NULL,
    "newprice" BIGINT NOT NULL,
    "createdat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_bought_events_pkey" PRIMARY KEY ("trxhash","ordinal")
);

-- CreateTable
CREATE TABLE "token_sold_events" (
    "trxhash" TEXT NOT NULL,
    "ordinal" BIGINT NOT NULL,
    "pool" TEXT NOT NULL,
    "seller" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "projectamountin" BIGINT NOT NULL,
    "stableamountout" BIGINT NOT NULL,
    "fromlocked" BOOLEAN NOT NULL,
    "newprice" BIGINT NOT NULL,
    "createdat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_sold_events_pkey" PRIMARY KEY ("trxhash","ordinal")
);

-- CreateTable
CREATE TABLE "initial_buy_executed_events" (
    "trxhash" TEXT NOT NULL,
    "ordinal" BIGINT NOT NULL,
    "pool" TEXT NOT NULL,
    "creator" TEXT NOT NULL,
    "stableamount" BIGINT NOT NULL,
    "tokensreceived" BIGINT NOT NULL,
    "islocked" BOOLEAN NOT NULL,
    "newprice" BIGINT NOT NULL DEFAULT 0,
    "createdat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "initial_buy_executed_events_pkey" PRIMARY KEY ("trxhash","ordinal")
);

-- CreateTable
CREATE TABLE "favorites" (
    "id" TEXT NOT NULL,
    "chain_id" INTEGER NOT NULL,
    "token_address" TEXT NOT NULL,
    "wallet_address" TEXT NOT NULL,
    "is_favorite" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "how_it_works_popup" (
    "id" TEXT NOT NULL,
    "wallet_address" TEXT NOT NULL,
    "show_popup" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "how_it_works_popup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "launchpad_config" (
    "id" TEXT NOT NULL,
    "chain_id" INTEGER NOT NULL,
    "fee" INTEGER NOT NULL DEFAULT 1000,
    "trading_fee" INTEGER NOT NULL DEFAULT 100,
    "require_raise_usd" INTEGER NOT NULL DEFAULT 100000,

    CONSTRAINT "launchpad_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "add_token_status" (
    "id" TEXT NOT NULL,
    "chain_id" INTEGER NOT NULL,
    "token_address" TEXT NOT NULL,
    "wallet_address" TEXT NOT NULL,
    "is_added" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "add_token_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "telegram_connections" (
    "id" TEXT NOT NULL,
    "wallet_address" TEXT NOT NULL,
    "telegram_id" BIGINT NOT NULL,
    "telegram_username" TEXT,
    "telegram_first_name" TEXT,
    "telegram_photo_url" TEXT,
    "is_group_member" BOOLEAN NOT NULL DEFAULT false,
    "alerts_enabled" BOOLEAN NOT NULL DEFAULT false,
    "auth_date" TIMESTAMP(3) NOT NULL,
    "connected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "telegram_connections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tokens_pooladdress_idx" ON "tokens"("pooladdress");

-- CreateIndex
CREATE INDEX "tokens_symbol_idx" ON "tokens"("symbol");

-- CreateIndex
CREATE INDEX "buys_token_idx" ON "buys"("token");

-- CreateIndex
CREATE INDEX "buys_recipient_idx" ON "buys"("recipient");

-- CreateIndex
CREATE INDEX "buys_blocktimestamp_idx" ON "buys"("blocktimestamp" DESC);

-- CreateIndex
CREATE INDEX "sells_token_idx" ON "sells"("token");

-- CreateIndex
CREATE INDEX "sells_recipient_idx" ON "sells"("recipient");

-- CreateIndex
CREATE INDEX "sells_blocktimestamp_idx" ON "sells"("blocktimestamp" DESC);

-- CreateIndex
CREATE INDEX "tokenholders_token_idx" ON "tokenholders"("token");

-- CreateIndex
CREATE INDEX "tokenholders_balance_idx" ON "tokenholders"("balance" DESC);

-- CreateIndex
CREATE INDEX "pool_created_events_pool_idx" ON "pool_created_events"("pool");

-- CreateIndex
CREATE INDEX "pool_created_events_projectmint_idx" ON "pool_created_events"("projectmint");

-- CreateIndex
CREATE INDEX "token_bought_events_pool_idx" ON "token_bought_events"("pool");

-- CreateIndex
CREATE INDEX "token_bought_events_recipient_idx" ON "token_bought_events"("recipient");

-- CreateIndex
CREATE INDEX "token_sold_events_pool_idx" ON "token_sold_events"("pool");

-- CreateIndex
CREATE INDEX "token_sold_events_seller_idx" ON "token_sold_events"("seller");

-- CreateIndex
CREATE INDEX "initial_buy_executed_events_pool_idx" ON "initial_buy_executed_events"("pool");

-- CreateIndex
CREATE INDEX "initial_buy_executed_events_creator_idx" ON "initial_buy_executed_events"("creator");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_chain_id_token_address_wallet_address_key" ON "favorites"("chain_id", "token_address", "wallet_address");

-- CreateIndex
CREATE UNIQUE INDEX "how_it_works_popup_wallet_address_key" ON "how_it_works_popup"("wallet_address");

-- CreateIndex
CREATE UNIQUE INDEX "launchpad_config_chain_id_key" ON "launchpad_config"("chain_id");

-- CreateIndex
CREATE UNIQUE INDEX "add_token_status_chain_id_token_address_wallet_address_key" ON "add_token_status"("chain_id", "token_address", "wallet_address");

-- CreateIndex
CREATE UNIQUE INDEX "telegram_connections_wallet_address_key" ON "telegram_connections"("wallet_address");

-- CreateIndex
CREATE INDEX "telegram_connections_telegram_id_idx" ON "telegram_connections"("telegram_id");
