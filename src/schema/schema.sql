CREATE TABLE IF NOT EXISTS cursors (
  id        TEXT PRIMARY KEY,
  cursor    TEXT NOT NULL,
  block_num BIGINT,
  block_id  TEXT
);

CREATE TABLE IF NOT EXISTS tokens (
  id              TEXT PRIMARY KEY,
  pooladdress     TEXT NOT NULL,
  name            TEXT NOT NULL,
  symbol          TEXT NOT NULL,
  glimitpercent   TEXT,
  glimitperiod    TEXT,
  wlimitpercent   TEXT,
  wlimitperiod    TEXT,
  createdat       TIMESTAMP(3) NOT NULL DEFAULT NOW(),
  lastfetchedat   TIMESTAMP(3) NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tokens_pooladdress ON tokens (pooladdress);
CREATE INDEX IF NOT EXISTS idx_tokens_symbol ON tokens (symbol);


CREATE TABLE IF NOT EXISTS buys (
  id              TEXT PRIMARY KEY,
  recipient       TEXT NOT NULL,
  token           TEXT NOT NULL,
  stableamountin  BIGINT NOT NULL,
  tokenamountout  BIGINT NOT NULL,
  blocknumber     BIGINT,
  blocktimestamp  BIGINT,
  logindex        INTEGER,
  newprice        BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_buys_token ON buys (token);
CREATE INDEX IF NOT EXISTS idx_buys_recipient ON buys (recipient);
CREATE INDEX IF NOT EXISTS idx_buys_blocktimestamp ON buys (blocktimestamp DESC);


CREATE TABLE IF NOT EXISTS sells (
  id              TEXT PRIMARY KEY,
  recipient       TEXT NOT NULL,
  token           TEXT NOT NULL,
  stableamountout BIGINT NOT NULL,
  tokenamountin   BIGINT NOT NULL,
  blocknumber     BIGINT,
  blocktimestamp  BIGINT,
  logindex        INTEGER,
  newprice        BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_sells_token ON sells (token);
CREATE INDEX IF NOT EXISTS idx_sells_recipient ON sells (recipient);
CREATE INDEX IF NOT EXISTS idx_sells_blocktimestamp ON sells (blocktimestamp DESC);


CREATE TABLE IF NOT EXISTS tokenholders (
  address     TEXT NOT NULL,
  token       TEXT NOT NULL,
  balance     DECIMAL(40, 0) NOT NULL DEFAULT 0,
  lastupdated TIMESTAMP(3) NOT NULL DEFAULT NOW(),
  logindex    INTEGER,

  PRIMARY KEY (address, token)
);

CREATE INDEX IF NOT EXISTS idx_tokenholders_token ON tokenholders (token);
CREATE INDEX IF NOT EXISTS idx_tokenholders_balance ON tokenholders (balance DESC);


CREATE TABLE IF NOT EXISTS pool_created_events (
  trxhash         TEXT NOT NULL,
  ordinal         BIGINT NOT NULL,
  pool            TEXT NOT NULL,
  projectmint     TEXT NOT NULL,
  creator         TEXT NOT NULL,
  pairtoken       TEXT NOT NULL,
  startprice      BIGINT NOT NULL,
  endprice        BIGINT NOT NULL,
  requireraiseusd BIGINT NOT NULL,
  haswalletlimits BOOLEAN NOT NULL,
  dextype         TEXT NOT NULL,
  createdat       TIMESTAMP(3) NOT NULL DEFAULT NOW(),

  PRIMARY KEY (trxhash, ordinal)
);

CREATE INDEX IF NOT EXISTS idx_pool_created_pool ON pool_created_events (pool);
CREATE INDEX IF NOT EXISTS idx_pool_created_projectmint ON pool_created_events (projectmint);
CREATE INDEX IF NOT EXISTS idx_pool_created_dextype ON pool_created_events (dextype);


CREATE TABLE IF NOT EXISTS token_bought_events (
  trxhash          TEXT NOT NULL,
  ordinal          BIGINT NOT NULL,
  pool             TEXT NOT NULL,
  buyer            TEXT NOT NULL,
  recipient        TEXT NOT NULL,
  stableamountin   BIGINT NOT NULL,
  projecttokensout BIGINT NOT NULL,
  islocked         BOOLEAN NOT NULL,
  newprice         BIGINT NOT NULL,
  createdat        TIMESTAMP(3) NOT NULL DEFAULT NOW(),

  PRIMARY KEY (trxhash, ordinal)
);

CREATE INDEX IF NOT EXISTS idx_token_bought_pool ON token_bought_events (pool);
CREATE INDEX IF NOT EXISTS idx_token_bought_recipient ON token_bought_events (recipient);


CREATE TABLE IF NOT EXISTS token_sold_events (
  trxhash         TEXT NOT NULL,
  ordinal         BIGINT NOT NULL,
  pool            TEXT NOT NULL,
  seller          TEXT NOT NULL,
  recipient       TEXT NOT NULL,
  projectamountin BIGINT NOT NULL,
  stableamountout BIGINT NOT NULL,
  fromlocked      BOOLEAN NOT NULL,
  newprice        BIGINT NOT NULL,
  createdat       TIMESTAMP(3) NOT NULL DEFAULT NOW(),

  PRIMARY KEY (trxhash, ordinal)
);

CREATE INDEX IF NOT EXISTS idx_token_sold_pool ON token_sold_events (pool);
CREATE INDEX IF NOT EXISTS idx_token_sold_seller ON token_sold_events (seller);


CREATE TABLE IF NOT EXISTS initial_buy_executed_events (
  trxhash        TEXT NOT NULL,
  ordinal        BIGINT NOT NULL,
  pool           TEXT NOT NULL,
  creator        TEXT NOT NULL,
  stableamount   BIGINT NOT NULL,
  tokensreceived BIGINT NOT NULL,
  islocked       BOOLEAN NOT NULL,
  newprice       BIGINT NOT NULL DEFAULT 0,
  createdat      TIMESTAMP(3) NOT NULL DEFAULT NOW(),

  PRIMARY KEY (trxhash, ordinal)
);

CREATE INDEX IF NOT EXISTS idx_initial_buy_pool ON initial_buy_executed_events (pool);
CREATE INDEX IF NOT EXISTS idx_initial_buy_creator ON initial_buy_executed_events (creator);