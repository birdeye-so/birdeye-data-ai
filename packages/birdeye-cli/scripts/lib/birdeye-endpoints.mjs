// Official Birdeye Data Services endpoint contracts and CU pricing rules.
// Checked against https://data.birdeye.so/docs/guides/what-is-compute-unit-cost
// and the bundled Mintlify/OpenAPI reference under knowledge/birdeye/docs.
export const birdeyeEndpoints = {
  "market.token-list": {
    method: "GET",
    path: "/defi/v3/token/list",
    docTitle: "Token - List (V3)",
    docUrl:
      "https://data.birdeye.so/docs/data-api/tokenmarket-list/get-defi-v3-token-list",
    cliCuNote: "50 CU fixed",
    upstreamCuNote: "Fixed: 50 CU",
  },
  "market.trending": {
    method: "GET",
    path: "/defi/token_trending",
    docTitle: "Token - Trending List",
    docUrl:
      "https://data.birdeye.so/docs/data-api/creation-trending/get-defi-token-trending",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "market.meme-list": {
    method: "GET",
    path: "/defi/v3/token/meme/list",
    docTitle: "Meme Token - List",
    docUrl:
      "https://data.birdeye.so/docs/data-api/meme/get-defi-v3-token-meme-list",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.meme-detail": {
    method: "GET",
    path: "/defi/v3/token/meme/detail/single",
    docTitle: "Meme Token Detail - Single",
    docUrl:
      "https://data.birdeye.so/docs/data-api/meme/get-defi-v3-token-meme-detail-single",
    cliCuNote: "15 CU fixed",
    upstreamCuNote: "Fixed: 15 CU",
  },
  "market.new-listings": {
    method: "GET",
    path: "/defi/v2/tokens/new_listing",
    docTitle: "Token - New Listing",
    docUrl:
      "https://data.birdeye.so/docs/data-api/tokenmarket-list/get-defi-v2-tokens-new-listing",
    cliCuNote: "25 CU fixed",
    upstreamCuNote: "Fixed: 25 CU",
  },
  "market.smart-money": {
    method: "GET",
    path: "/smart-money/v1/token/list",
    docTitle: "Smart Money - Token List",
    docUrl:
      "https://data.birdeye.so/docs/data-api/smart-money/get-smart-money-v1-token-list",
    cliCuNote: "20 CU fixed",
    upstreamCuNote: "Fixed: 20 CU",
  },
  "token.overview": {
    method: "GET",
    path: "/defi/token_overview",
    docTitle: "Token - Overview",
    docUrl:
      "https://data.birdeye.so/docs/data-api/stats/get-defi-token-overview",
    cliCuNote: "18 CU base (21 CU when includes=money_flow)",
    upstreamCuNote:
      "Fixed: 18 CU base on live BDS endpoint docs (15 CU in earlier CU summary table); optional Solana includes add CU",
  },
  "token.security": {
    method: "GET",
    path: "/defi/token_security",
    docTitle: "Token - Security",
    docUrl:
      "https://data.birdeye.so/docs/data-api/security/get-defi-token-security",
    cliCuNote: "30 CU fixed",
    upstreamCuNote:
      "Fixed: 30 CU on live BDS endpoint docs (25 CU in earlier CU summary table)",
  },
  "token.trade-data": {
    method: "GET",
    path: "/defi/v3/token/trade-data/single",
    docTitle: "Token - Trade Data (Single)",
    docUrl:
      "https://data.birdeye.so/docs/data-api/stats/get-defi-v3-token-trade-data-single",
    cliCuNote: "12 CU fixed",
    upstreamCuNote:
      "Fixed: 12 CU on endpoint page (10 CU in earlier CU summary table)",
  },
  "token.holders": {
    method: "GET",
    path: "/defi/v3/token/holder",
    docTitle: "Token - Holder (V3)",
    docUrl:
      "https://data.birdeye.so/docs/data-api/holder/get-defi-v3-token-holder",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.holder-distribution": {
    method: "GET",
    path: "/holder/v1/distribution",
    docTitle: "Token - Holder Distribution",
    docUrl:
      "https://data.birdeye.so/docs/data-api/holder/get-holder-v1-distribution",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.holder-profile": {
    method: "GET",
    path: "/token/v1/holder-profile",
    docTitle: "Token - Holder Profile",
    docUrl:
      "https://data.birdeye.so/docs/data-api/holder/get-token-v1-holder-profile",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.holder-positions": {
    method: "GET",
    path: "/token/v1/holder-positions",
    docTitle: "Token - Holder Positions",
    docUrl:
      "https://data.birdeye.so/docs/data-api/holder/get-token-v1-holder-positions",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.tags-tracker": {
    method: "GET",
    path: "/token/v1/wallet-tags-tracker",
    docTitle: "Token - Wallet Tags Tracker",
    docUrl:
      "https://data.birdeye.so/docs/data-api/holder/get-token-v1-wallet-tags-tracker",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.tags-tracker-details": {
    method: "GET",
    path: "/token/v1/wallet-tags-tracker/details",
    docTitle: "Token - Wallet Tags Tracker Details",
    docUrl:
      "https://data.birdeye.so/docs/data-api/holder/get-token-v1-wallet-tags-tracker-details",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.money-flow": {
    method: "POST",
    path: "/defi/v3/token/money-flow",
    docTitle: "Token Money Flow",
    docUrl:
      "https://data.birdeye.so/docs/data-api/smart-money/post-defi-v3-token-money-flow",
    cliCuNote: "10 CU fixed",
    upstreamCuNote: "Fixed: 10 CU",
  },
  "token.top-traders": {
    method: "GET",
    path: "/defi/v2/tokens/top_traders",
    docTitle: "Token - Top Traders",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/get-defi-v2-tokens-top-traders",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "token.markets": {
    method: "GET",
    path: "/defi/v2/markets",
    docTitle: "Token - All Market List",
    docUrl:
      "https://data.birdeye.so/docs/data-api/tokenmarket-list/get-defi-v2-markets",
    cliCuNote: "25 CU fixed",
    upstreamCuNote:
      "Fixed: 25 CU on endpoint page (20 CU in earlier CU summary table)",
  },
  "market.pair-overview": {
    method: "GET",
    path: "/defi/v3/pair/overview/single",
    docTitle: "Pair - Pair Overview (Single)",
    docUrl:
      "https://data.birdeye.so/docs/data-api/stats/get-defi-v3-pair-overview-single",
    cliCuNote: "18 CU fixed",
    upstreamCuNote: "Fixed: 18 CU",
  },
  "market.ohlcv": {
    method: "GET",
    path: "/defi/v3/ohlcv",
    docTitle: "OHLCV V3",
    docUrl:
      "https://data.birdeye.so/docs/data-api/price-ohlcv/get-defi-v3-ohlcv",
    cliCuNote: "100 CU provisional upper bound",
    upstreamCuNote:
      "Dynamic by candle count: <=100: 25 CU; <=300: 30 CU; <=1000: 40 CU; <=2000: 75 CU; <=5000: 100 CU",
  },
  "token.liquidity-history": {
    method: "GET",
    path: "/defi/v3/liquidity/history/token",
    docTitle: "Liquidity History - Token",
    docUrl:
      "https://data.birdeye.so/docs/data-api/price-ohlcv/get-defi-v3-liquidity-history-token",
    cliCuNote:
      "Provisional 3x base (60 CU at 1m, 150 CU at 4h, 600 CU at 1D for count <= 100)",
    upstreamCuNote:
      "Dynamic-by-resolution: ceil(base * depth * lookback), base 20/50/200 CU (1m/4h/1D), depth x1 (<=100), lookback x1 (<1d), x1.5 (1-100d), x3 (>100d)",
  },
  "token.liquidity-ohlc": {
    method: "GET",
    path: "/defi/v3/liquidity/ohlc/token",
    docTitle: "Liquidity OHLC - Token",
    docUrl:
      "https://data.birdeye.so/docs/data-api/price-ohlcv/get-defi-v3-liquidity-ohlc-token",
    cliCuNote: "30 CU provisional (from Token DD specification)",
    upstreamCuNote:
      "Dynamic-by-resolution: ceil(base * depth * lookback); 30 CU is a provisional local reservation, not a verified billing cap",
  },
  "portfolio.pnl-summary": {
    method: "GET",
    path: "/wallet/v2/pnl/summary",
    docTitle: "Wallet - PnL Summary",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/get-wallet-v2-pnl-summary",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "portfolio.pnl-details": {
    method: "POST",
    path: "/wallet/v2/pnl/details",
    docTitle: "Wallet - PnL Details",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/post-wallet-v2-pnl-details",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "portfolio.holdings": {
    method: "GET",
    path: "/wallet/v2/current-net-worth",
    docTitle: "Wallet - Portfolio / Current Net Worth (V2)",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/get-wallet-v2-current-net-worth",
    cliCuNote: "30 CU fixed",
    upstreamCuNote: "Fixed: 30 CU",
  },
  "portfolio.first-funded": {
    method: "POST",
    path: "/wallet/v2/tx/first-funded",
    docTitle: "Wallet - First Tx Funded",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/post-wallet-v2-tx-first-funded",
    cliCuNote: "40 CU (1 wallet per request)",
    upstreamCuNote: "Batch: ceil(40 * wallet_count^0.5) = 40 CU for 1 wallet",
  },
  "portfolio.transactions": {
    method: "GET",
    path: "/v1/wallet/tx_list",
    docTitle: "Wallet - Transaction History (Beta)",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/get-v1-wallet-tx-list",
    cliCuNote: "50 CU fixed",
    upstreamCuNote: "Fixed: 50 CU",
  },
  "portfolio.trades": {
    method: "GET",
    path: "/trader/txs/seek_by_time",
    docTitle: "Trader - Trades Seek By Time",
    docUrl:
      "https://data.birdeye.so/docs/data-api/transactions/get-trader-txs-seek-by-time",
    cliCuNote: "12 CU fixed",
    upstreamCuNote: "Fixed: 12 CU",
  },
  "portfolio.net-worth-history": {
    method: "GET",
    path: "/wallet/v2/net-worth",
    docTitle: "Wallet - Net Worth Chart",
    docUrl:
      "https://data.birdeye.so/docs/data-api/wallet-networth-pnl/get-wallet-v2-net-worth",
    cliCuNote: "50 CU fixed",
    upstreamCuNote: "Fixed: 50 CU",
  },
};
