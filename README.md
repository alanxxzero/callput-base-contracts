<div align="center">

# CallPut

**On-chain options on crypto and real-world assets — Base contracts**

[![Chain](https://img.shields.io/badge/Base-8453-0a0a0a)](https://basescan.org)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.16-363636?logo=solidity)](#build)
[![BaseScan source coverage](https://img.shields.io/badge/BaseScan-118%2F118%20with%20source-2ea44f)](deployments/source-verification.json)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Website](https://app.callput.app) · [Docs](https://docs.callput.app) · [X](https://x.com/CallPutApp)

[Status](#implementation-and-deployment-status) · [Addresses](#deployed-addresses) · [Manifest](deployments/base-mainnet.json) · [Reproduce](#how-to-reproduce)

</div>

CallPut is an options protocol where **every position is a token**. A trader
buys or sells a call spread or a put spread and receives a single
ERC-1155 token whose ID encodes the full contract: underlying, expiry, strategy
and every leg's strike and side. A shared liquidity vault underwrites the other
side, fully collateralized, and pays out in USDC at expiry.

This repository contains the Solidity source, build configuration and deployment
record for **Base mainnet**. Contracts cover **BTC, ETH, 15 stocks and 6 ETFs**,
with **USDC** as the settlement asset. Related contract snapshots are available
for [Robinhood Chain](https://github.com/alanxxzero/callput-robinhood-contracts)
and [Giwa](https://github.com/alanxxzero/callput-giwa-contracts).

## Implementation and deployment status

Read-only checks on **2026-12-06 KST** used finalized Base block
[66,519,494](https://basescan.org/block/66519494) (2026-12-05 18:11:14 UTC).
The checks covered implementation and admin slots, runtime code, market indices,
activation, token bindings, Controller permissions, the strategy mask and USDC pool accounting.
The hosted app returned HTTP 200. No funded transaction was submitted.

### Implemented and deployed

| Area | Scope / checked state |
| --- | --- |
| Contracts and verification | All 25 current protocol implementations match the standalone compiler output byte-for-byte. BaseScan verifies their source directly, and Sourcify reports exact creation and runtime matches for all 25. [Verification report](deployments/source-verification.json). |
| Open, close and settle | Four vertical spreads enabled (`allowedStrategiesMask = 0x1e0`). ERC-1155 positions support early close and expiry settlement. |
| Asset deployment and listing | All 23 underlyings registered and active. Every market maps to its published OptionsToken and every OptionsToken authorizes the Controller. |
| Application and market data | The [Base app](https://app.callput.app) responded. Prices, keeper execution and order fills were outside this check. |
| Liquidity | The S vault recorded 193,658.626393 USDC in `poolAmounts(USDC)`. The M and L vaults each recorded zero. Available order capacity depends on vault reservations and limits. |

### Not enabled, pending or outside this repository

| Area | Limitation / remaining work |
| --- | --- |
| Additional strategies | Single-leg strategies are disabled. The four-leg encoding also requires strategy-specific pricing and execution before additional strategies can trade. |
| Rewards and referrals UI | Referral is deployed. The rewards and referrals interface was outside this check. |
| Full-stack reproduction | The frontend, keepers and indexer are maintained separately. Use the hosted app for the manual flow below. |
| Funded end-to-end verification | A funded open, close or settlement was not performed. |

The [manifest](deployments/base-mainnet.json), [source metadata](SOURCE.json) and
[deployment record](docs/base-mainnet-deployment.md) document the checked state.
Execution also depends on market hours, a valid expiry, fresh prices and pool capacity.

## Highlights

| | |
| --- | --- |
| **Strategies as tokens** | A vertical spread is one token, not two loose legs. The 256-bit token ID is the full term sheet. See [Option tokens](#option-tokens). |
| **Real-world asset options** | Call and put spreads on equities and ETFs (NVDA, TSLA, AAPL, SPY, QQQ …) next to BTC and ETH. |
| **Fully collateralized** | The maximum payout is reserved in the vault when a position opens. Spreads cap the loss on both sides. |
| **Pooled liquidity** | LPs underwrite options through one shared USDC liquidity pool and earn premiums and fees. |
| **Verifiable** | Pinned compiler settings, local runtime comparisons and address-by-address explorer results. |

## Options underlyings — 23 assets

**BTC · ETH · 15 stocks · 6 ETFs** — all 23 have deployed option-token contracts
and active market registration at the checked block. Available expiries and
quotes are shown in the app. Stock and ETF trading follows configured market hours.

| Category | Underlyings |
| --- | --- |
| Crypto | **BTC, ETH** |
| Stocks | **AAPL, AMZN, COIN, CRCL, GOOGL, HOOD, META, MSFT, MU, NVDA, PLTR, SKHY, SNDK, SPCX, TSLA** |
| ETFs | **DRAM, EWY, KDEF, QQQ, SOXL, SPY** |

Each underlying has its own `OptionsToken` contract. Stock and ETF underlyings
are price identifiers; options on them are cash-settled in USDC, so no tokenized
share custody is involved.

## Option tokens

A CallPut position is an [`OptionsToken`](contracts/tokens/OptionsToken.sol)
(ERC-1155) balance. The token ID is built by
[`Utils.formatOptionTokenId`](contracts/Utils.sol) and packs the whole
instrument into 256 bits:

| Bits | Field | Width |
| --- | --- | --- |
| 255 – 240 | Underlying asset index | 16 |
| 239 – 200 | Expiry (Unix seconds) | 40 |
| 199 – 196 | Strategy | 4 |
| 195 – 194 | Leg count − 1 | 2 |
| 193 – 146 | Leg 1: `isBuy` · strike · `isCall` | 1 + 46 + 1 |
| 145 – 98 | Leg 2 | 48 |
| 97 – 50 | Leg 3 | 48 |
| 49 – 2 | Leg 4 | 48 |
| 1 – 0 | Vault index | 2 |

The encoded strike field is 46 bits. Five Base implementations used the historical
[Utils parser](contracts/Utils.base.sol), which reads its low 42 bits. The remaining
implementations were built with the [46-bit parser](contracts/Utils.sol). See
[SOURCE.json](SOURCE.json) for the five build targets.

Decode the fields with the parser from the corresponding source group:

```solidity
(
    uint16 underlyingAssetIndex,
    uint40 expiry,
    Utils.Strategy strategy,
    uint8 legs,
    bool[4] memory isBuys,
    uint48[4] memory strikePrices,
    bool[4] memory isCalls,
    uint8 vaultIndex
) = Utils.parseOptionTokenId(optionTokenId);
```

### Supported strategies

| ID | Strategy | Legs | Enabled on Base |
| --- | --- | --- | --- |
| 1 – 4 | Buy Call · Sell Call · Buy Put · Sell Put | 1 | — |
| 5 | Buy Call Spread | 2 | ✓ |
| 6 | Sell Call Spread | 2 | ✓ |
| 7 | Buy Put Spread | 2 | ✓ |
| 8 | Sell Put Spread | 2 | ✓ |

Strategies are switched on by a bitmask in `Controller`. Base is configured
with the four vertical spreads (`allowedStrategiesMask = 0x1e0`), so every position
has a defined maximum loss and a defined maximum payout.

### Design properties

- **One token per strategy.** Both legs of a spread live in one ID, so a spread is
  opened, transferred, closed and settled as one unit.
- **Canonical.** Legs are sorted by strike before encoding. The same strategy
  always produces the same ID, and positions from different traders are fungible.
- **Mirrored.** On every open the trader receives the ID and the vault receives
  its mirror — the same ID with each leg's `isBuy` bit flipped. When a vault
  ends up holding both sides of an ID, keepers net them through `Controller`
  and the reserved collateral is released.
- **Bearer instrument.** Close and settlement act on the caller's own token
  balance. Whoever holds the token owns the payoff. Positions move with a
  standard ERC-1155 transfer: to another wallet, through OTC or on any
  ERC-1155 marketplace.
- **Room to grow.** The format has four leg slots and a 16-value strategy field
  (eight defined). Additional multi-leg strategies would still need strategy
  recognition, pricing, risk checks and activation; they are not enabled today.

## How a trade works

The diagram describes the contract flow. Follow [How to reproduce](#how-to-reproduce)
for reviewer prerequisites, app steps and expected results.

```mermaid
sequenceDiagram
    autonumber
    actor W as Trader wallet
    participant PM as PositionManager
    actor Keeper
    participant Core as Controller + Vault
    W->>USDC: For an open, approve Controller to spend USDC if needed
    W->>PM: Submit open or close request with ETH execution fee
    Keeper->>FastPriceFeed: Update prices and trigger execution
    FastPriceFeed->>PM: Execute queued requests
    PM->>Core: Open or close position
    Core-->>Core: On open, mint the mirror position and reserve collateral
    PM-->>W: On fill, deliver option tokens on open or any proceeds on close
    Keeper->>SettlePriceFeed: Publish the expiry price
    W->>SettleManager: Settle an expired position held by this wallet
    SettleManager-->>W: Transfer any USDC payout
```

Execution price is the oracle mark price plus a risk premium when buying, or
minus it when selling. Premiums paid into a vault are released to LPs over time
rather than all at once.

## Architecture

```mermaid
flowchart LR
    subgraph Engine["Trading engine"]
        PM[PositionManager] --> C[Controller]
        C --> OM[OptionsMarket]
        SM[SettleManager]
    end
    subgraph Liquidity["Shared liquidity pool"]
        V[Vault] --- VU[VaultUtils]
        OLP[OlpManager · OLP · rewards] --> V
    end
    subgraph Pricing["Oracles"]
        VPF[VaultPriceFeed]
        SPF[SpotPriceFeed]
        FPF[FastPriceFeed]
        PVF[PositionValueFeed]
        STF[SettlePriceFeed]
    end
    C -->|mint · burn| OT[OptionsToken ×23<br/>ERC-1155]
    W((Trader wallet)) -->|createOpenPosition · createClosePosition| PM
    W -->|settlePosition| SM
    C --> V
    SM --> C
    V --> VPF
    VPF --> STF
    K((Keepers)) -->|update prices and execute| FPF
    FPF -->|executePositions| PM
    K -->|feedSettlePrices| STF
    AUTH[OptionsAuthority] -.->|roles| Engine
```

| Module | Key contracts | Responsibility |
| --- | --- | --- |
| Options market | `OptionsMarket`, `PositionManager`, `Controller` | Markets, order execution and position accounting |
| Liquidity | `Vault`, `VaultUtils`, `OlpManager` | Shared liquidity pool and liquidity management |
| Settlement | `SettleManager`, `SettlePriceFeed` | Expiry settlement and settlement prices |
| Pricing | `SpotPriceFeed`, `FastPriceFeed`, `VaultPriceFeed`, `PositionValueFeed` | Price inputs and option valuation |
| Tokens and rewards | `OptionsToken`, `USDG`, `OLP`, reward contracts | ERC-1155 positions, pool accounting, LP tokens and rewards |
| Permissions | `OptionsAuthority`, `ProxyAdmin` | Core roles and proxy upgrade administration |
| Referrals and reads | `Referral`, `ViewAggregator` | Referral relationships and aggregated protocol data |

Core contracts use OpenZeppelin transparent proxies (EIP-1967).

## Base mainnet

| Setting | Value |
| --- | --- |
| Chain ID | `8453` |
| Explorer | [BaseScan](https://basescan.org) |
| Public RPC | `https://mainnet.base.org` |
| Gas token | ETH |
| Settlement asset | USDC (6 decimals) |
| Enabled strategies | Buy/Sell Call Spread, Buy/Sell Put Spread |
| Underlyings | 23 registered and active |

## Deployed addresses

The [mainnet deployment manifest](deployments/base-mainnet.json) includes all three
vaults and their related contracts. Integrations use the **Address** column for
transparent proxies. **Implementation** links point to the logic contracts.

### Core protocol

| Contract | Address (explorer) | Implementation |
| --- | --- | --- |
| OptionsMarket | [`0xBD40a87CcBD20E44C45F19A074E7d67Ee85327c7`](https://basescan.org/address/0xBD40a87CcBD20E44C45F19A074E7d67Ee85327c7) | [impl](https://basescan.org/address/0x000ccFe36f03729FE69F33c7b20274C698a0797a#code) |
| Controller | [`0xfc61ba50AE7B9C4260C9f04631Ff28D5A2Fa4EB2`](https://basescan.org/address/0xfc61ba50AE7B9C4260C9f04631Ff28D5A2Fa4EB2) | [impl](https://basescan.org/address/0x4535c9d93B2db132F7049b6ac49ccF3E8BfE343E#code) |
| PositionManager | [`0x83B04701B227B045CBBAF921377137fF595a54af`](https://basescan.org/address/0x83B04701B227B045CBBAF921377137fF595a54af) | [impl](https://basescan.org/address/0x5031aa107820158Cc6cE24687c37E71c9D8c6Cb4#code) |
| SettleManager | [`0x81A58c7F737a18a8964F62A2C165675C1819E77C`](https://basescan.org/address/0x81A58c7F737a18a8964F62A2C165675C1819E77C) | [impl](https://basescan.org/address/0x74e9aF4D21872f63F146555e2BB35F73Adbc498e#code) |
| OptionsAuthority | [`0xA99d360aF317b962c37a8FC2E5096c55E6087233`](https://basescan.org/address/0xA99d360aF317b962c37a8FC2E5096c55E6087233) | [impl](https://basescan.org/address/0x52cA26e783aa02Bd98Ba6CAA21C12eD3Eee6AC3B#code) |
| ViewAggregator | [`0x9060a53f764578230674074cbCa9Daa9fbCa85A8`](https://basescan.org/address/0x9060a53f764578230674074cbCa9Daa9fbCa85A8) | [impl](https://basescan.org/address/0xF65f943ce078a40C9518D9C4B2E895606b003016#code) |
| Referral | [`0x321C9BaC0F88A84E942857377B5550e830431AF6`](https://basescan.org/address/0x321C9BaC0F88A84E942857377B5550e830431AF6) | [impl](https://basescan.org/address/0x6C924658ACcE3BE7D3Ee7c6277f83EA1ec920A5A#code) |
| FeeDistributor | [`0x780b6b94C0FfCf8E659727CE421e976C1b6784Bc`](https://basescan.org/address/0x780b6b94C0FfCf8E659727CE421e976C1b6784Bc) | [impl](https://basescan.org/address/0x05E2bD5B42897018019F4e5309Ee363E18efDDF6#code) |
| ProxyAdmin | [`0x182aA7Cb0Eab75E33ee861902B5C49Ae2dD0ce10`](https://basescan.org/address/0x182aA7Cb0Eab75E33ee861902B5C49Ae2dD0ce10) | — |
| Governance Safe | [`0x636CDdd2F8b18193Fea67e46F904a92706407316`](https://basescan.org/address/0x636CDdd2F8b18193Fea67e46F904a92706407316) | [impl](https://basescan.org/address/0x29fcB43b46531BcA003ddC8FCB67FFE91900C762#code) |

The governance Safe owns OptionsAuthority and ProxyAdmin.

### Liquidity pool

| Contract | Address (explorer) | Implementation |
| --- | --- | --- |
| Vault | [`0xF9Ba07Ba4aD84D6Af640ebf28E2B98c135a207A3`](https://basescan.org/address/0xF9Ba07Ba4aD84D6Af640ebf28E2B98c135a207A3) | [impl](https://basescan.org/address/0x8228046D990bf432ce9F2a19D1786a3515A3FEE1#code) |
| VaultUtils | [`0x12180108505230FD5698fE8175F9697a53f389ff`](https://basescan.org/address/0x12180108505230FD5698fE8175F9697a53f389ff) | [impl](https://basescan.org/address/0xcEE828087FF795209EBc8471B56Fb9dB5A97Bf43#code) |
| OlpManager | [`0xCa32A46B7F95d227293Fea228B2212EF797ec338`](https://basescan.org/address/0xCa32A46B7F95d227293Fea228B2212EF797ec338) | [impl](https://basescan.org/address/0x30DA29bDd2E620D0a406d2f238f866D31019305b#code) |

The table shows the funded S pool. All M and L addresses are in the manifest.

### Oracles

| Contract | Address (explorer) | Implementation |
| --- | --- | --- |
| VaultPriceFeed | [`0xAc6bdD45d70DC41d6426B6433c1D017170cf33A4`](https://basescan.org/address/0xAc6bdD45d70DC41d6426B6433c1D017170cf33A4) | [impl](https://basescan.org/address/0xAB99E202aa9c9238f3007481B9770FcCE5661F12#code) |
| SpotPriceFeed | [`0x9eFCa77b626021f98342721Eba1a936137583b19`](https://basescan.org/address/0x9eFCa77b626021f98342721Eba1a936137583b19) | [impl](https://basescan.org/address/0x56B7dC3bC57BCc70674C42b14fE2D496Cf742CD6#code) |
| FastPriceFeed | [`0xFd8fB8C96044cB35491f65F42edaE26047856bE9`](https://basescan.org/address/0xFd8fB8C96044cB35491f65F42edaE26047856bE9) | [impl](https://basescan.org/address/0xb9d77F9181EE7887BFfFD5E8Ddc817345383a8af#code) |
| FastPriceEvents | [`0xC78764f0ebf90B1e76fea753FEC810eBbeEf9922`](https://basescan.org/address/0xC78764f0ebf90B1e76fea753FEC810eBbeEf9922) | [impl](https://basescan.org/address/0x8420122C36F6d3556c1E84b5Ac5402aAdc0Aab19#code) |
| SettlePriceFeed | [`0xfd1Ca63B2b31ebaDDB17EbB7bCAcb5a834DaC3c6`](https://basescan.org/address/0xfd1Ca63B2b31ebaDDB17EbB7bCAcb5a834DaC3c6) | [impl](https://basescan.org/address/0xA1a0B37Ba1b0516b7Fe2dB3FAa8210B2E287a1Ec#code) |
| PositionValueFeed | [`0x6ad232A0dD0D26Dc54e1117e7b7Dc548BE4eB652`](https://basescan.org/address/0x6ad232A0dD0D26Dc54e1117e7b7Dc548BE4eB652) | [impl](https://basescan.org/address/0x34014a1F7E635831b3f072fA87DC520437C09A72#code) |
| BasePrimaryOracle | [`0xf78ea59667c31a0C2B77757A2C2ab5d980D08536`](https://basescan.org/address/0xf78ea59667c31a0C2B77757A2C2ab5d980D08536) | [impl](https://basescan.org/address/0xBd2C2A9E1a8F4d5dCeE8EaFdbF20E85623FF86Fc#code) |

### Protocol tokens

| Contract | Address (explorer) | Implementation |
| --- | --- | --- |
| OptionsToken — BTC | [`0xc399D89bd99B7b68026703482bb6A2B9c69cE444`](https://basescan.org/address/0xc399D89bd99B7b68026703482bb6A2B9c69cE444) | [impl](https://basescan.org/address/0x9337ed1666b28f2d6b8b7058c45f91D8BbD419eD#code) |
| OptionsToken — ETH | [`0x648DE615abD9339F5C85ed00cfD946C69BF858fA`](https://basescan.org/address/0x648DE615abD9339F5C85ed00cfD946C69BF858fA) | [impl](https://basescan.org/address/0x9337ed1666b28f2d6b8b7058c45f91D8BbD419eD#code) |
| USDG | [`0x77bA171EcFFdB7f1Ee5F5Fd2C028345B5c3CEF81`](https://basescan.org/address/0x77bA171EcFFdB7f1Ee5F5Fd2C028345B5c3CEF81) | [impl](https://basescan.org/address/0xb16CBa1159f7f5eb1B2c3874FE82CfcEC411c80d#code) |
| OLP | [`0x5CA572Ebd1473858d4Fb91e52573450022a625d2`](https://basescan.org/address/0x5CA572Ebd1473858d4Fb91e52573450022a625d2) | [impl](https://basescan.org/address/0x54a5b13eaeE6e9539Cc32C9Cc4c887FD80810842#code) |

`OptionsToken` is ERC-1155. The internal `S_USDG` token uses 18 decimals for
vault accounting; `S_OLP` represents liquidity in the S pool.

<details>
<summary>Reward and liquidity queue contracts</summary>

| Contract | Address (explorer) | Implementation |
| --- | --- | --- |
| RewardTracker | [`0xEd089a7CC0eA5E62e0E4F0204FEd87F3C26F286B`](https://basescan.org/address/0xEd089a7CC0eA5E62e0E4F0204FEd87F3C26F286B) | [impl](https://basescan.org/address/0x4DeE94ebc8b48E25D6b9c7c730B873b38A4d8762#code) |
| RewardDistributor | [`0xDd9AA01dBc1dad45eDeCda7E3a5852bF191213e9`](https://basescan.org/address/0xDd9AA01dBc1dad45eDeCda7E3a5852bF191213e9) | [impl](https://basescan.org/address/0x76cA8f9b83115D31cd5a6476F36597d45e75C70B#code) |
| RewardRouterV2 | [`0x6d5a85E6300Fe2452F1d84aeFb0681269A7eA6D0`](https://basescan.org/address/0x6d5a85E6300Fe2452F1d84aeFb0681269A7eA6D0) | [impl](https://basescan.org/address/0x596fc712F3E46995Eee5A01Ff21Bc3dAc9f3EafF#code) |
| OlpQueue | [`0x2f36a53a123426799a752dE9db0d0Fda3481e4D5`](https://basescan.org/address/0x2f36a53a123426799a752dE9db0d0Fda3481e4D5) | [impl](https://basescan.org/address/0x929D3F5Fe43F378467a4AF3CC9F0c10931F83262#code) |

</details>

### Stock & ETF underlyings (21)

Each underlying is a zero-supply ERC-20 price identifier with a matching
OptionsToken proxy. All 23 OptionsTokens share one implementation.

| Underlying | Underlying address | OptionsToken address |
| --- | --- | --- |
| TSLA | [`0xb0a617bCa4c67f7A57d96b3b9f70d00f66Da9D71`](https://basescan.org/address/0xb0a617bCa4c67f7A57d96b3b9f70d00f66Da9D71) | [`0xA6Bf25B9cB1BD079c9640aA9C798130d668600d9`](https://basescan.org/address/0xA6Bf25B9cB1BD079c9640aA9C798130d668600d9) |
| QQQ | [`0x1e2A220B0c054580dD0E0dfE69a7694D9d1D2037`](https://basescan.org/address/0x1e2A220B0c054580dD0E0dfE69a7694D9d1D2037) | [`0x3886905F9990943631c252ebe01F53FA964f49Fa`](https://basescan.org/address/0x3886905F9990943631c252ebe01F53FA964f49Fa) |
| SPY | [`0xBCE136f8d8EE722A6C910a3d4598bcab1F9404A3`](https://basescan.org/address/0xBCE136f8d8EE722A6C910a3d4598bcab1F9404A3) | [`0x8257c5570240346DD00ddF952d750d71DEF25A3e`](https://basescan.org/address/0x8257c5570240346DD00ddF952d750d71DEF25A3e) |
| EWY | [`0x5100b47F48aAf1b31f9Af29c8E9D27823385a131`](https://basescan.org/address/0x5100b47F48aAf1b31f9Af29c8E9D27823385a131) | [`0x68D167810e044641cc44178063a185BeA0F6EFf0`](https://basescan.org/address/0x68D167810e044641cc44178063a185BeA0F6EFf0) |
| NVDA | [`0xcA00BFE890A30AF19c516eb042A63C14A394bE69`](https://basescan.org/address/0xcA00BFE890A30AF19c516eb042A63C14A394bE69) | [`0x4f7A323E1067286962553269bA98386a5b44b118`](https://basescan.org/address/0x4f7A323E1067286962553269bA98386a5b44b118) |
| COIN | [`0x7e6f70E84262254C519B77AE399E0015b7567504`](https://basescan.org/address/0x7e6f70E84262254C519B77AE399E0015b7567504) | [`0x2Ad942ca8F22761CDc5F40FDb70Dd5ac5fF40641`](https://basescan.org/address/0x2Ad942ca8F22761CDc5F40FDb70Dd5ac5fF40641) |
| SPCX | [`0x2b177DA7e990eabbF1cA3EE3cbeDf2cFF453f071`](https://basescan.org/address/0x2b177DA7e990eabbF1cA3EE3cbeDf2cFF453f071) | [`0xD866425f79603d444b21bA6C6B17e31C00E1692f`](https://basescan.org/address/0xD866425f79603d444b21bA6C6B17e31C00E1692f) |
| MU | [`0xc96C6DF58fBBAECC1626D36EFC81D2905D7a54C8`](https://basescan.org/address/0xc96C6DF58fBBAECC1626D36EFC81D2905D7a54C8) | [`0xbb2EC5C3DA6C17Cd470812C8B4E660a283390711`](https://basescan.org/address/0xbb2EC5C3DA6C17Cd470812C8B4E660a283390711) |
| SKHY | [`0x98c448D9157fD68147fA41cCaD25D898DDF8b85a`](https://basescan.org/address/0x98c448D9157fD68147fA41cCaD25D898DDF8b85a) | [`0xe99DB918aaFaC955fdB22A52e37a1A514c4332eF`](https://basescan.org/address/0xe99DB918aaFaC955fdB22A52e37a1A514c4332eF) |
| SNDK | [`0x9525981E4843049E4C0ca1bc3a8bd21cb0Acc7c9`](https://basescan.org/address/0x9525981E4843049E4C0ca1bc3a8bd21cb0Acc7c9) | [`0xA504da11dD80311A7288F628D45DfB68e61dD1f4`](https://basescan.org/address/0xA504da11dD80311A7288F628D45DfB68e61dD1f4) |
| DRAM | [`0xFAe6B56Cb3EaDe8fc7F64bbfE9C3091C142091c1`](https://basescan.org/address/0xFAe6B56Cb3EaDe8fc7F64bbfE9C3091C142091c1) | [`0xFB5B322f9Bac5390A756E9349aBbDE6922BdBdbE`](https://basescan.org/address/0xFB5B322f9Bac5390A756E9349aBbDE6922BdBdbE) |
| META | [`0x24703D4D9EC6F260Bd72F19d4df2833f0b5439e5`](https://basescan.org/address/0x24703D4D9EC6F260Bd72F19d4df2833f0b5439e5) | [`0x9895295b7c9106FF638A8EB3Abc7699d2d9aae85`](https://basescan.org/address/0x9895295b7c9106FF638A8EB3Abc7699d2d9aae85) |
| GOOGL | [`0xF8766Bbedaa1c7C17bc96f520367713f2b13B45A`](https://basescan.org/address/0xF8766Bbedaa1c7C17bc96f520367713f2b13B45A) | [`0x667cAeBB1504b05d10A337b7623632b41441Ee82`](https://basescan.org/address/0x667cAeBB1504b05d10A337b7623632b41441Ee82) |
| AAPL | [`0xcA327e3b39DAd7A06b0f5259065705565F37b9DE`](https://basescan.org/address/0xcA327e3b39DAd7A06b0f5259065705565F37b9DE) | [`0xeaEC004AA3a97B83BF718e053d15a7E6dA417E55`](https://basescan.org/address/0xeaEC004AA3a97B83BF718e053d15a7E6dA417E55) |
| CRCL | [`0x7dC5e07D8FbDE79351D006390777468312ea2a9a`](https://basescan.org/address/0x7dC5e07D8FbDE79351D006390777468312ea2a9a) | [`0x45a0D59e1Af36F29c429394e10272a582553877d`](https://basescan.org/address/0x45a0D59e1Af36F29c429394e10272a582553877d) |
| AMZN | [`0x682692bEBb8B084Bc4d59e388f0726D55544CFd3`](https://basescan.org/address/0x682692bEBb8B084Bc4d59e388f0726D55544CFd3) | [`0xF89d1500cC8E1fe7C314E12475bC6C6Acbf9792E`](https://basescan.org/address/0xF89d1500cC8E1fe7C314E12475bC6C6Acbf9792E) |
| MSFT | [`0x63DF674D0ae251e6041860fe52FF65189D3f4dd5`](https://basescan.org/address/0x63DF674D0ae251e6041860fe52FF65189D3f4dd5) | [`0xdCd9bAE81ae3f528476c7d6170172c8e98F8e5E1`](https://basescan.org/address/0xdCd9bAE81ae3f528476c7d6170172c8e98F8e5E1) |
| PLTR | [`0xa40C5B16Ce0dC7E1E50593d83Bdc283F4539452E`](https://basescan.org/address/0xa40C5B16Ce0dC7E1E50593d83Bdc283F4539452E) | [`0x11e66d4a97aB5709Ba1D541D8d01Bb5b733D1Ec2`](https://basescan.org/address/0x11e66d4a97aB5709Ba1D541D8d01Bb5b733D1Ec2) |
| HOOD | [`0x22832Ecdc92710fC9471a390B0F6f5a947f16474`](https://basescan.org/address/0x22832Ecdc92710fC9471a390B0F6f5a947f16474) | [`0x6B904748Fb58D24500638570Cd7ACd520FBD31dc`](https://basescan.org/address/0x6B904748Fb58D24500638570Cd7ACd520FBD31dc) |
| SOXL | [`0x9edD0fd9AB1139932Cc67a1c0FA133A82449F89B`](https://basescan.org/address/0x9edD0fd9AB1139932Cc67a1c0FA133A82449F89B) | [`0xa22D3145DD7E32BfE47F19C9aD5AA584Dfe612f5`](https://basescan.org/address/0xa22D3145DD7E32BfE47F19C9aD5AA584Dfe612f5) |
| KDEF | [`0xE06D4622E2fdd2417785cF4B24739dCE34217702`](https://basescan.org/address/0xE06D4622E2fdd2417785cF4B24739dCE34217702) | [`0x73Ad6522a4f0eD2b92451688D87998a027ae4eC5`](https://basescan.org/address/0x73Ad6522a4f0eD2b92451688D87998a027ae4eC5) |

### External assets

| Asset | Address (explorer) | Decimals | Role |
| --- | --- | --- | --- |
| USDC | [`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`](https://basescan.org/address/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) | 6 | Trading collateral and settlement |
| WBTC | [`0x0555E30da8f98308EdB960aa94C0Db47230d2B9c`](https://basescan.org/address/0x0555E30da8f98308EdB960aa94C0Db47230d2B9c) | 8 | BTC underlying asset |
| WETH | [`0x4200000000000000000000000000000000000006`](https://basescan.org/address/0x4200000000000000000000000000000000000006) | 18 | ETH underlying asset |

## Verification

| Check | Status |
| --- | --- |
| Standalone compilation | Passed for both source groups with Solidity 0.8.16 |
| Deployment receipts and runtime code | Rechecked the 25 implementation creation receipts and the Safe upgrade receipt. All 118 inventory addresses had code. |
| Source comparison | The complete deployed runtime, including compiler metadata, matches the local build for all 25 protocol implementations and 21 direct market identifiers. |
| Explorer publication | On 2026-12-06 KST, BaseScan showed source for all 118 addresses, with 31 direct exact matches, 1 genesis bytecode match and 86 links to verified source at another address. Sourcify reported 87 exact matches, 10 other matches and 21 addresses without a match. |

The SOXL and KDEF OptionsToken proxy shells both have exact creation and runtime
matches on Sourcify. BaseScan verifies SOXL directly and links KDEF to the SOXL shell’s source.
The [address-by-address results](deployments/source-verification.json) include
explorer links and runtime hashes. The [deployment record](docs/base-mainnet-deployment.md)
links the upgrade transaction.

### Current implementations

The 65 CallPut transparent proxies use 25 unique implementations at the checked block.

| # | Contract | Current implementation |
| --- | --- | --- |
| 1 | BasePrimaryOracle | [`0xbd2c2a9e1a8f4d5dcee8eafdbf20e85623ff86fc`](https://basescan.org/address/0xbd2c2a9e1a8f4d5dcee8eafdbf20e85623ff86fc#code) |
| 2 | Controller | [`0x4535c9d93b2db132f7049b6ac49ccf3e8bfe343e`](https://basescan.org/address/0x4535c9d93b2db132f7049b6ac49ccf3e8bfe343e#code) |
| 3 | FastPriceEvents | [`0x8420122c36f6d3556c1e84b5ac5402aadc0aab19`](https://basescan.org/address/0x8420122c36f6d3556c1e84b5ac5402aadc0aab19#code) |
| 4 | FastPriceFeed | [`0xb9d77f9181ee7887bfffd5e8ddc817345383a8af`](https://basescan.org/address/0xb9d77f9181ee7887bfffd5e8ddc817345383a8af#code) |
| 5 | FeeDistributor | [`0x05e2bd5b42897018019f4e5309ee363e18efddf6`](https://basescan.org/address/0x05e2bd5b42897018019f4e5309ee363e18efddf6#code) |
| 6 | OLP | [`0x54a5b13eaee6e9539cc32c9cc4c887fd80810842`](https://basescan.org/address/0x54a5b13eaee6e9539cc32c9cc4c887fd80810842#code) |
| 7 | OlpManager | [`0x30da29bdd2e620d0a406d2f238f866d31019305b`](https://basescan.org/address/0x30da29bdd2e620d0a406d2f238f866d31019305b#code) |
| 8 | OlpQueue | [`0x929d3f5fe43f378467a4af3cc9f0c10931f83262`](https://basescan.org/address/0x929d3f5fe43f378467a4af3cc9f0c10931f83262#code) |
| 9 | OptionsAuthority | [`0x52ca26e783aa02bd98ba6caa21c12ed3eee6ac3b`](https://basescan.org/address/0x52ca26e783aa02bd98ba6caa21c12ed3eee6ac3b#code) |
| 10 | OptionsMarket | [`0x000ccfe36f03729fe69f33c7b20274c698a0797a`](https://basescan.org/address/0x000ccfe36f03729fe69f33c7b20274c698a0797a#code) |
| 11 | OptionsToken | [`0x9337ed1666b28f2d6b8b7058c45f91d8bbd419ed`](https://basescan.org/address/0x9337ed1666b28f2d6b8b7058c45f91d8bbd419ed#code) |
| 12 | PositionManager | [`0x5031aa107820158cc6ce24687c37e71c9d8c6cb4`](https://basescan.org/address/0x5031aa107820158cc6ce24687c37e71c9d8c6cb4#code) |
| 13 | PositionValueFeed | [`0x34014a1f7e635831b3f072fa87dc520437c09a72`](https://basescan.org/address/0x34014a1f7e635831b3f072fa87dc520437c09a72#code) |
| 14 | Referral | [`0x6c924658acce3be7d3ee7c6277f83ea1ec920a5a`](https://basescan.org/address/0x6c924658acce3be7d3ee7c6277f83ea1ec920a5a#code) |
| 15 | RewardDistributor | [`0x76ca8f9b83115d31cd5a6476f36597d45e75c70b`](https://basescan.org/address/0x76ca8f9b83115d31cd5a6476f36597d45e75c70b#code) |
| 16 | RewardRouterV2 | [`0x596fc712f3e46995eee5a01ff21bc3dac9f3eaff`](https://basescan.org/address/0x596fc712f3e46995eee5a01ff21bc3dac9f3eaff#code) |
| 17 | RewardTracker | [`0x4dee94ebc8b48e25d6b9c7c730b873b38a4d8762`](https://basescan.org/address/0x4dee94ebc8b48e25d6b9c7c730b873b38a4d8762#code) |
| 18 | SettleManager | [`0x74e9af4d21872f63f146555e2bb35f73adbc498e`](https://basescan.org/address/0x74e9af4d21872f63f146555e2bb35f73adbc498e#code) |
| 19 | SettlePriceFeed | [`0xa1a0b37ba1b0516b7fe2db3faa8210b2e287a1ec`](https://basescan.org/address/0xa1a0b37ba1b0516b7fe2db3faa8210b2e287a1ec#code) |
| 20 | SpotPriceFeed | [`0x56b7dc3bc57bcc70674c42b14fe2d496cf742cd6`](https://basescan.org/address/0x56b7dc3bc57bcc70674c42b14fe2d496cf742cd6#code) |
| 21 | USDG | [`0xb16cba1159f7f5eb1b2c3874fe82cfcec411c80d`](https://basescan.org/address/0xb16cba1159f7f5eb1b2c3874fe82cfcec411c80d#code) |
| 22 | Vault | [`0x8228046d990bf432ce9f2a19d1786a3515a3fee1`](https://basescan.org/address/0x8228046d990bf432ce9f2a19d1786a3515a3fee1#code) |
| 23 | VaultPriceFeed | [`0xab99e202aa9c9238f3007481b9770fcce5661f12`](https://basescan.org/address/0xab99e202aa9c9238f3007481b9770fcce5661f12#code) |
| 24 | VaultUtils | [`0xcee828087ff795209ebc8471b56fb9db5a97bf43`](https://basescan.org/address/0xcee828087ff795209ebc8471b56fb9db5a97bf43#code) |
| 25 | ViewAggregator | [`0xf65f943ce078a40c9518d9c4b2e895606b003016`](https://basescan.org/address/0xf65f943ce078a40c9518d9c4b2e895606b003016#code) |

## Build

Prerequisites: Git, Node.js, npm and a POSIX shell. Pin the published contract snapshot before
installing dependencies.

```sh
git clone https://github.com/alanxxzero/callput-base-contracts.git
cd callput-base-contracts
git checkout 2d74e90b49a01b337cea36ce98c21a73180f6086
npm ci
npm run compile
```

Hardhat uses the pinned local `solc` WASM compiler. After dependency installation,
compilation needs no RPC connection, wallet key or compiler download. The first
optimized build can take several minutes. Expected result: successful compilation
and generated `artifacts/`. The npm scripts are `compile` and `clean`; neither
starts a local trading service.

| Setting | Value |
| --- | --- |
| Solidity | `0.8.16+commit.07a7930e` |
| Optimizer | enabled, `runs: 10` |
| viaIR | `true` |
| EVM target | `london` |
| OpenZeppelin Contracts | `4.9.6` |
| Remapping | `@openzeppelin/=node_modules/@openzeppelin/` |

Hardhat builds the default and historical source groups in sequence. The outputs live
in `artifacts/current` and `artifacts/historical`. Compiler settings are in [hardhat.config.js](hardhat.config.js) and
[foundry.toml](foundry.toml). Dependencies are pinned in
[package-lock.json](package-lock.json).

The Foundry configuration covers the current-source targets. Use `npm run compile`
to reproduce both source groups and the runtime hashes in the manifest.

## How to reproduce

### 1. Build the pinned snapshot

Run the [Build](#build) commands above. This verifies the standalone contract
build; it does not start the app or deploy contracts. No wallet or funds are needed.

### 2. Verify the network and deployment

With `curl`, run these read-only calls against the public RPC:

```sh
curl --silent --show-error --fail --max-time 30 \
  -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' \
  https://mainnet.base.org

curl --silent --show-error --fail --max-time 30 \
  -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":2,"method":"eth_getCode","params":["0xfc61ba50AE7B9C4260C9f04631Ff28D5A2Fa4EB2","0x3f701c6"]}' \
  https://mainnet.base.org
```

Expected: `0x2105` (chain ID **8453**) and non-empty Controller proxy bytecode.
An RPC error or timeout is not a successful check. Compare addresses and source
verification with the [manifest](deployments/base-mainnet.json) and
[verification report](deployments/source-verification.json); code presence alone
does not establish source equivalence or trading readiness.

### 3. Reproduce a trade in the hosted app

This example uses USDC for payment and payout. Execution requires live keepers
and prices, an open market and sufficient liquidity.

| Step | Action | Expected result |
| --- | --- | --- |
| 1. Connect | Open [app.callput.app](https://app.callput.app), select **Base** and connect your wallet. | Your connected wallet is the sender for trade requests. |
| 2. Open | Select an unexpired vertical spread, two strikes and an amount. If needed, approve Controller to spend the USDC, then submit the open request to PositionManager with the ETH execution fee. | PositionManager receives the USDC and queues the request for keeper execution. |
| 3. Verify | After the request fills, view the position and inspect its execution transaction on BaseScan. | Your wallet holds the ERC-1155 balance for that spread. |
| 4. Close or settle | Submit a close request before expiry, or choose **Settle** from the wallet holding the position after the expiry price is published. | On close, the wallet receives any proceeds after execution. On settlement, SettleManager pays any USDC due to the calling wallet. |

Use the app's current dates, strikes and quotes. A funded trade was outside the
scope of this snapshot.

## Source

The 118 Solidity files include 115 unchanged files from CallPut commit
`758dfb0b4f20e5ebadbd72ff0a0285cb776a6513`, two Base-specific manager sources
and the historical Utils parser. The primary oracle is disabled and
`VaultPriceFeed` uses `SpotPriceFeed` at the checked block.
See [SOURCE.json](SOURCE.json) and the [comparison with the public snapshots](docs/changes-since-giwa.md).

Frontend, keeper and deployment tooling are maintained separately. Test utilities
included in the source tree are outside the mainnet deployment.

## License

[MIT](LICENSE). Original per-file license and copyright notices are preserved.
