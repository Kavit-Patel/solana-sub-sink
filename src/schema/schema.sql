-- -- CREATE TABLE IF NOT EXISTS initial_buy_executed_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     creator TEXT NOT NULL,
-- --     stableAmount BIGINT NOT NULL,
-- --     tokensReceived BIGINT NOT NULL,
-- --     isLocked BOOLEAN NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_initial_buy_executed_events_pool ON initial_buy_executed_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_initial_buy_executed_events_creator ON initial_buy_executed_events (creator);

-- -- CREATE TABLE IF NOT EXISTS pool_created_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     projectMint TEXT NOT NULL,
-- --     creator TEXT NOT NULL,
-- --     pairToken TEXT NOT NULL,
-- --     startPrice BIGINT NOT NULL,
-- --     endPrice BIGINT NOT NULL,
-- --     requireRaiseUsd BIGINT NOT NULL,
-- --     hasWalletLimits BOOLEAN NOT NULL,
-- --     useRaydium BOOLEAN NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_pool_created_events_pool ON pool_created_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_pool_created_events_project_mint ON pool_created_events (projectMint);


-- -- CREATE TABLE IF NOT EXISTS token_bought_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     buyer TEXT NOT NULL,
-- --     recipient TEXT NOT NULL,
-- --     stableAmountIn BIGINT NOT NULL,
-- --     projectTokensOut BIGINT NOT NULL,
-- --     isLocked BOOLEAN NOT NULL,
-- --     newPrice BIGINT NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_token_bought_events_pool ON token_bought_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_token_bought_events_recipient ON token_bought_events (recipient);



-- -- CREATE TABLE IF NOT EXISTS token_sold_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     seller TEXT NOT NULL,
-- --     recipient TEXT NOT NULL,
-- --     projectAmountIn BIGINT NOT NULL,
-- --     stableAmountOut BIGINT NOT NULL,
-- --     fromLocked BOOLEAN NOT NULL,
-- --     newPrice BIGINT NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_token_sold_events_pool ON token_sold_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_token_sold_events_seller ON token_sold_events (seller);




-- -- CREATE TABLE IF NOT EXISTS tokens (
-- --     id TEXT PRIMARY KEY, -- projectMint
-- --     poolAddress TEXT NOT NULL,
-- --     name TEXT NOT NULL,
-- --     symbol TEXT NOT NULL,
-- --     gLimitPercent TEXT,
-- --     gLimitPeriod TEXT,
-- --     wLimitPercent TEXT,
-- --     wLimitPeriod TEXT,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     lastFetchedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_tokens_pool_address ON tokens (poolAddress);
-- -- CREATE INDEX IF NOT EXISTS idx_tokens_symbol ON tokens (symbol);



-- -- CREATE TABLE IF NOT EXISTS tokenHolders (
-- --     address TEXT NOT NULL,
-- --     token TEXT NOT NULL,
-- --     balance DECIMAL(40,0) DEFAULT 0,
-- --     lastUpdated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     logIndex INTEGER,
-- --     PRIMARY KEY (address, token)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_token_holders_token ON tokenHolders (token);
-- -- CREATE INDEX IF NOT EXISTS idx_token_holders_balance ON tokenHolders (balance DESC);




-- -- CREATE TABLE IF NOT EXISTS buys (
-- --     id TEXT PRIMARY KEY,
-- --     recipient TEXT NOT NULL,
-- --     token TEXT NOT NULL,
-- --     stableAmountIn BIGINT NOT NULL,
-- --     tokenAmountOut BIGINT NOT NULL,
-- --     blockNumber BIGINT,
-- --     blockTimestamp BIGINT,
-- --     logIndex INTEGER
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_buys_token ON buys (token);
-- -- CREATE INDEX IF NOT EXISTS idx_buys_recipient ON buys (recipient);
-- -- CREATE INDEX IF NOT EXISTS idx_buys_timestamp ON buys (blockTimestamp DESC);



-- -- CREATE TABLE IF NOT EXISTS sells (
-- --     id TEXT PRIMARY KEY,
-- --     recipient TEXT NOT NULL,
-- --     token TEXT NOT NULL,
-- --     stableAmountOut BIGINT NOT NULL,
-- --     tokenAmountIn BIGINT NOT NULL,
-- --     blockNumber BIGINT,
-- --     blockTimestamp BIGINT,
-- --     logIndex INTEGER
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_sells_token ON sells (token);
-- -- CREATE INDEX IF NOT EXISTS idx_sells_recipient ON sells (recipient);
-- -- CREATE INDEX IF NOT EXISTS idx_sells_timestamp ON sells (blockTimestamp DESC);





-- -- CREATE TABLE IF NOT EXISTS cursors (
-- --     id TEXT PRIMARY KEY,
-- --     cursor TEXT NOT NULL,
-- --     block_num BIGINT,
-- --     block_id TEXT
-- -- );



















-- -- CREATE TABLE IF NOT EXISTS initial_buy_executed_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     creator TEXT NOT NULL,
-- --     stableAmount BIGINT NOT NULL,
-- --     tokensReceived BIGINT NOT NULL,
-- --     isLocked BOOLEAN NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_initial_buy_executed_events_pool ON initial_buy_executed_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_initial_buy_executed_events_creator ON initial_buy_executed_events (creator);

-- -- CREATE TABLE IF NOT EXISTS pool_created_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     projectMint TEXT NOT NULL,
-- --     creator TEXT NOT NULL,
-- --     pairToken TEXT NOT NULL,
-- --     startPrice BIGINT NOT NULL,
-- --     endPrice BIGINT NOT NULL,
-- --     requireRaiseUsd BIGINT NOT NULL,
-- --     hasWalletLimits BOOLEAN NOT NULL,
-- --     useRaydium BOOLEAN NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_pool_created_events_pool ON pool_created_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_pool_created_events_project_mint ON pool_created_events (projectMint);


-- -- CREATE TABLE IF NOT EXISTS token_bought_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     buyer TEXT NOT NULL,
-- --     recipient TEXT NOT NULL,
-- --     stableAmountIn BIGINT NOT NULL,
-- --     projectTokensOut BIGINT NOT NULL,
-- --     isLocked BOOLEAN NOT NULL,
-- --     newPrice BIGINT NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_token_bought_events_pool ON token_bought_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_token_bought_events_recipient ON token_bought_events (recipient);



-- -- CREATE TABLE IF NOT EXISTS token_sold_events (
-- --     trxHash TEXT NOT NULL,
-- --     ordinal BIGINT NOT NULL,
-- --     pool TEXT NOT NULL,
-- --     seller TEXT NOT NULL,
-- --     recipient TEXT NOT NULL,
-- --     projectAmountIn BIGINT NOT NULL,
-- --     stableAmountOut BIGINT NOT NULL,
-- --     fromLocked BOOLEAN NOT NULL,
-- --     newPrice BIGINT NOT NULL,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     PRIMARY KEY (trxHash, ordinal)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_token_sold_events_pool ON token_sold_events (pool);
-- -- CREATE INDEX IF NOT EXISTS idx_token_sold_events_seller ON token_sold_events (seller);




-- -- CREATE TABLE IF NOT EXISTS tokens (
-- --     id TEXT PRIMARY KEY, -- projectMint
-- --     poolAddress TEXT NOT NULL,
-- --     name TEXT NOT NULL,
-- --     symbol TEXT NOT NULL,
-- --     gLimitPercent TEXT,
-- --     gLimitPeriod TEXT,
-- --     wLimitPercent TEXT,
-- --     wLimitPeriod TEXT,
-- --     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     lastFetchedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_tokens_pool_address ON tokens (poolAddress);
-- -- CREATE INDEX IF NOT EXISTS idx_tokens_symbol ON tokens (symbol);



-- -- CREATE TABLE IF NOT EXISTS tokenHolders (
-- --     address TEXT NOT NULL,
-- --     token TEXT NOT NULL,
-- --     balance DECIMAL(40,0) DEFAULT 0,
-- --     lastUpdated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     logIndex INTEGER,
-- --     PRIMARY KEY (address, token)
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_token_holders_token ON tokenHolders (token);
-- -- CREATE INDEX IF NOT EXISTS idx_token_holders_balance ON tokenHolders (balance DESC);




-- -- CREATE TABLE IF NOT EXISTS buys (
-- --     id TEXT PRIMARY KEY,
-- --     recipient TEXT NOT NULL,
-- --     token TEXT NOT NULL,
-- --     stableAmountIn BIGINT NOT NULL,
-- --     tokenAmountOut BIGINT NOT NULL,
-- --     blockNumber BIGINT,
-- --     blockTimestamp BIGINT,
-- --     logIndex INTEGER,
-- --     newPrice BIGINT DEFAULT 0
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_buys_token ON buys (token);
-- -- CREATE INDEX IF NOT EXISTS idx_buys_recipient ON buys (recipient);
-- -- CREATE INDEX IF NOT EXISTS idx_buys_timestamp ON buys (blockTimestamp DESC);



-- -- CREATE TABLE IF NOT EXISTS sells (
-- --     id TEXT PRIMARY KEY,
-- --     recipient TEXT NOT NULL,
-- --     token TEXT NOT NULL,
-- --     stableAmountOut BIGINT NOT NULL,
-- --     tokenAmountIn BIGINT NOT NULL,
-- --     blockNumber BIGINT,
-- --     blockTimestamp BIGINT,
-- --     logIndex INTEGER,
-- --     newPrice BIGINT DEFAULT 0
-- -- );
-- -- CREATE INDEX IF NOT EXISTS idx_sells_token ON sells (token);
-- -- CREATE INDEX IF NOT EXISTS idx_sells_recipient ON sells (recipient);
-- -- CREATE INDEX IF NOT EXISTS idx_sells_timestamp ON sells (blockTimestamp DESC);





-- -- CREATE TABLE IF NOT EXISTS cursors (
-- --     id TEXT PRIMARY KEY,
-- --     cursor TEXT NOT NULL,
-- --     block_num BIGINT,
-- --     block_id TEXT
-- -- );




-- CREATE TABLE IF NOT EXISTS initial_buy_executed_events (
--     trxHash TEXT NOT NULL,
--     ordinal BIGINT NOT NULL,
--     pool TEXT NOT NULL,
--     creator TEXT NOT NULL,
--     stableAmount BIGINT NOT NULL,
--     tokensReceived BIGINT NOT NULL,
--     isLocked BOOLEAN NOT NULL,
--     newPrice BIGINT NOT NULL DEFAULT 0,
--     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     PRIMARY KEY (trxHash, ordinal)
-- );
-- CREATE INDEX IF NOT EXISTS idx_initial_buy_executed_events_pool ON initial_buy_executed_events (pool);
-- CREATE INDEX IF NOT EXISTS idx_initial_buy_executed_events_creator ON initial_buy_executed_events (creator);

-- CREATE TABLE IF NOT EXISTS pool_created_events (
--     trxHash TEXT NOT NULL,
--     ordinal BIGINT NOT NULL,
--     pool TEXT NOT NULL,
--     projectMint TEXT NOT NULL,
--     creator TEXT NOT NULL,
--     pairToken TEXT NOT NULL,
--     startPrice BIGINT NOT NULL,
--     endPrice BIGINT NOT NULL,
--     requireRaiseUsd BIGINT NOT NULL,
--     hasWalletLimits BOOLEAN NOT NULL,
--     useRaydium BOOLEAN NOT NULL,
--     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     PRIMARY KEY (trxHash, ordinal)
-- );
-- CREATE INDEX IF NOT EXISTS idx_pool_created_events_pool ON pool_created_events (pool);
-- CREATE INDEX IF NOT EXISTS idx_pool_created_events_project_mint ON pool_created_events (projectMint);

-- CREATE TABLE IF NOT EXISTS token_bought_events (
--     trxHash TEXT NOT NULL,
--     ordinal BIGINT NOT NULL,
--     pool TEXT NOT NULL,
--     buyer TEXT NOT NULL,
--     recipient TEXT NOT NULL,
--     stableAmountIn BIGINT NOT NULL,
--     projectTokensOut BIGINT NOT NULL,
--     isLocked BOOLEAN NOT NULL,
--     newPrice BIGINT NOT NULL,
--     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     PRIMARY KEY (trxHash, ordinal)
-- );
-- CREATE INDEX IF NOT EXISTS idx_token_bought_events_pool ON token_bought_events (pool);
-- CREATE INDEX IF NOT EXISTS idx_token_bought_events_recipient ON token_bought_events (recipient);

-- CREATE TABLE IF NOT EXISTS token_sold_events (
--     trxHash TEXT NOT NULL,
--     ordinal BIGINT NOT NULL,
--     pool TEXT NOT NULL,
--     seller TEXT NOT NULL,
--     recipient TEXT NOT NULL,
--     projectAmountIn BIGINT NOT NULL,
--     stableAmountOut BIGINT NOT NULL,
--     fromLocked BOOLEAN NOT NULL,
--     newPrice BIGINT NOT NULL,
--     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     PRIMARY KEY (trxHash, ordinal)
-- );
-- CREATE INDEX IF NOT EXISTS idx_token_sold_events_pool ON token_sold_events (pool);
-- CREATE INDEX IF NOT EXISTS idx_token_sold_events_seller ON token_sold_events (seller);

-- CREATE TABLE IF NOT EXISTS tokens (
--     id TEXT PRIMARY KEY,
--     poolAddress TEXT NOT NULL,
--     name TEXT NOT NULL,
--     symbol TEXT NOT NULL,
--     gLimitPercent TEXT,
--     gLimitPeriod TEXT,
--     wLimitPercent TEXT,
--     wLimitPeriod TEXT,
--     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     lastFetchedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
-- CREATE INDEX IF NOT EXISTS idx_tokens_pool_address ON tokens (poolAddress);
-- CREATE INDEX IF NOT EXISTS idx_tokens_symbol ON tokens (symbol);

-- CREATE TABLE IF NOT EXISTS tokenHolders (
--     address TEXT NOT NULL,
--     token TEXT NOT NULL,
--     balance DECIMAL(40,0) DEFAULT 0,
--     lastUpdated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     logIndex INTEGER,
--     PRIMARY KEY (address, token)
-- );
-- CREATE INDEX IF NOT EXISTS idx_token_holders_token ON tokenHolders (token);
-- CREATE INDEX IF NOT EXISTS idx_token_holders_balance ON tokenHolders (balance DESC);

-- CREATE TABLE IF NOT EXISTS buys (
--     id TEXT PRIMARY KEY,
--     recipient TEXT NOT NULL,
--     token TEXT NOT NULL,
--     stableAmountIn BIGINT NOT NULL,
--     tokenAmountOut BIGINT NOT NULL,
--     blockNumber BIGINT,
--     blockTimestamp BIGINT,
--     logIndex INTEGER,
--     newPrice BIGINT DEFAULT 0
-- );
-- CREATE INDEX IF NOT EXISTS idx_buys_token ON buys (token);
-- CREATE INDEX IF NOT EXISTS idx_buys_recipient ON buys (recipient);
-- CREATE INDEX IF NOT EXISTS idx_buys_timestamp ON buys (blockTimestamp DESC);

-- CREATE TABLE IF NOT EXISTS sells (
--     id TEXT PRIMARY KEY,
--     recipient TEXT NOT NULL,
--     token TEXT NOT NULL,
--     stableAmountOut BIGINT NOT NULL,
--     tokenAmountIn BIGINT NOT NULL,
--     blockNumber BIGINT,
--     blockTimestamp BIGINT,
--     logIndex INTEGER,
--     newPrice BIGINT DEFAULT 0
-- );
-- CREATE INDEX IF NOT EXISTS idx_sells_token ON sells (token);
-- CREATE INDEX IF NOT EXISTS idx_sells_recipient ON sells (recipient);
-- CREATE INDEX IF NOT EXISTS idx_sells_timestamp ON sells (blockTimestamp DESC);

-- CREATE TABLE IF NOT EXISTS cursors (
--     id TEXT PRIMARY KEY,
--     cursor TEXT NOT NULL,
--     block_num BIGINT,
--     block_id TEXT
-- );