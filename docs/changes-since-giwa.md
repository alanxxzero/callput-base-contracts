# Changes since the public contract snapshots

The table compares Git blobs under `contracts/`. Deployment addresses and state are recorded separately in the [Base manifest](../deployments/base-mainnet.json).

| Public contract snapshot | Identical | Changed | Base only | Reference only |
| --- | ---: | ---: | ---: | ---: |
| [Robinhood Chain](https://github.com/alanxxzero/callput-robinhood-contracts/tree/446162305bce5db15bbc514cae045a0af1b19aa2) | 91 | 26 | 1 | 10 |
| [Giwa](https://github.com/alanxxzero/callput-giwa-contracts/tree/6e142b82ec803d0caff4a6657643dc72e8649476) | 88 | 27 | 3 | 0 |

## Changes from Robinhood Chain

Most changed files contain the permissions that Base deployed in its governance upgrade.
`contracts/Utils.base.sol` is the historical parser used by five implementations.
Their compiler inputs and deployed hashes are identified in [SOURCE.json](../SOURCE.json)
and the [verification report](../deployments/source-verification.json).

| Source | Base revision |
| --- | --- |
| `contracts/AuthorityUtil.sol` | Adds governance and shared keeper/admin checks and restricts authority replacement. |
| `contracts/BasePositionManager.sol` | Historical manager base with governance-gated approve and sendValue. |
| `contracts/Controller.sol` | Owner configures vaults, pricing and plugins. Built with the historical parser. |
| `contracts/OlpManager.sol` | Owner configures vault, utilities, feeds, handlers and AUM adjustments. |
| `contracts/OptionsAuthority.sol` | Owner manages privileged roles. Keeper checks use the shared keeper role. |
| `contracts/OptionsMarket.sol` | Owner sets the settlement asset. Keepers and admins can add and remove series. |
| `contracts/PositionManager.sol` | Historical request layout, public request-index getters and owner-gated emergencyRecovery. The later recoverExpiredRequest entry point is absent. |
| `contracts/Vault.sol` | Owner controls privileged configuration. Listing permissions validate the token template and existing exposure. |
| `contracts/VaultUtils.sol` | Owner sets managers and referrals. Built with the historical parser. |
| `contracts/ViewAggregator.sol` | Admin configures vault views. |
| `contracts/oracles/FastPriceEvents.sol` | Owner manages price-feed authorization. |
| `contracts/oracles/FastPriceFeed.sol` | Owner configures the event contract. Price updates use the keeper role. |
| `contracts/oracles/PositionValueFeed.sol` | Owner sets the position manager. |
| `contracts/oracles/SettlePriceFeed.sol` | Emits CorrectSettlePrice when a keeper changes a previously recorded price. |
| `contracts/oracles/VaultPriceFeed.sol` | Owner controls oracle routing. Listing changes validate the underlying. Built with the historical parser. |
| `contracts/peripherals/FeeDistributor.sol` | Owner configures fee routing and reward wiring. |
| `contracts/peripherals/Referral.sol` | Owner can set parent and grandparent assignments in bulk. |
| `contracts/staking/OlpQueue.sol` | Owner authorizes forced unstake release. |
| `contracts/staking/RewardDistributor.sol` | Owner controls reward configuration. |
| `contracts/staking/RewardRouterV2.sol` | Owner controls router wiring. |
| `contracts/staking/RewardTracker.sol` | Owner controls privileged tracker configuration. |
| `contracts/tokens/BaseToken.sol` | Governance gates privileged token configuration and claim recovery. |
| `contracts/tokens/MintableBaseToken.sol` | Governance controls minter authorization. |
| `contracts/tokens/OptionsToken.sol` | Owner sets token handlers. |
| `contracts/tokens/USDG.sol` | Owner authorizes vaults. |
| `contracts/tokens/YieldToken.sol` | Governance gates privileged yield and handler configuration. |

SettleManager has the same source text as the Robinhood Chain snapshot. Its Base
build inherits the historical BasePositionManager and uses the historical Utils
dependency. Rebuilding the files with one shared parser changes the compiler output.

Relative to Giwa, the source tree also retains `peripherals/PublicFaucet.sol` and
`oracles/PrimaryOracle.sol` from the later public snapshot. The deployed primary
oracle on Base uses `oracles/chains/BasePrimaryOracle.sol`. The main Utils parser
retains the later 46-bit decoding correction.
