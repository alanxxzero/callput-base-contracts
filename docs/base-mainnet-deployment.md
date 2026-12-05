# Base mainnet deployment

The [manifest](../deployments/base-mainnet.json) records 91 named addresses and
27 additional logic addresses at finalized block [66,519,494](https://basescan.org/block/66519494)
(2026-12-05 18:11:14 UTC, 2026-12-06 KST). All 118 returned runtime code.

## Core upgrade and ownership

The 25 current CallPut logic contracts were created at blocks 53,784,512 through
53,785,787. The manifest includes each successful creation receipt, block hash
and implementation address. The [Safe execution](https://basescan.org/tx/0x5540eb5765d5b54b0fbd1389f648ed0a2203f87d6f86e2c3e595119f4521e178)
at block 53,947,015 emitted 63 `Upgraded` events and an execution-success event.
Each event's implementation agrees with the slot at the snapshot block.

At the snapshot, 65 CallPut proxy addresses had nonzero EIP-1967 implementation
and admin slots. All had ProxyAdmin `0x182aA7Cb0Eab75E33ee861902B5C49Ae2dD0ce10`
as admin. ProxyAdmin and OptionsAuthority both reported the governance
[Safe](https://basescan.org/address/0x636CDdd2F8b18193Fea67e46F904a92706407316) as owner.
The Safe's `masterCopy()` and `getThreshold()` returned the recorded singleton and
a threshold of three. External USDC uses the legacy ZeppelinOS implementation and
admin slots. The manifest records both proxy types separately.

## Markets and liquidity

OptionsMarket returned the USDC address from `mainStableAsset()` and 24 from
`nextUnderlyingAssetIndex()`. For every occupied index 1–23, forward and reverse
index lookups agreed, `isUnderlyingAssetActive` was true and the mapped OptionsToken
returned true for `isHandler(Controller)`. All 21 equity and ETF identifiers had
zero ERC-20 total supply. `allowedStrategiesMask()` on Controller returned 480
(`0x1e0`). Controller's three vault slots matched the S, M and L manifest entries.

At six decimals, `poolAmounts(USDC)` was 193,658.626393 in S and zero in both M
and L. All three internal USDG accounting tokens reported 18 decimals. The
primary oracle was disabled and the secondary spot feed was enabled and set to SpotPriceFeed.

## Addresses

The 21 stock and ETF pairs appear in the [underlying address table](../README.md#stock--etf-underlyings-21). The [manifest](../deployments/base-mainnet.json) also records the implementation slots and runtime hashes.

| Key | Contract | Address |
| --- | --- | --- |
| `OPTIONS_AUTHORITY` | OptionsAuthority | [`0xA99d360aF317b962c37a8FC2E5096c55E6087233`](https://basescan.org/address/0xA99d360aF317b962c37a8FC2E5096c55E6087233) |
| `VAULT_PRICE_FEED` | VaultPriceFeed | [`0xAc6bdD45d70DC41d6426B6433c1D017170cf33A4`](https://basescan.org/address/0xAc6bdD45d70DC41d6426B6433c1D017170cf33A4) |
| `OPTIONS_MARKET` | OptionsMarket | [`0xBD40a87CcBD20E44C45F19A074E7d67Ee85327c7`](https://basescan.org/address/0xBD40a87CcBD20E44C45F19A074E7d67Ee85327c7) |
| `S_VAULT` | Vault | [`0xF9Ba07Ba4aD84D6Af640ebf28E2B98c135a207A3`](https://basescan.org/address/0xF9Ba07Ba4aD84D6Af640ebf28E2B98c135a207A3) |
| `M_VAULT` | Vault | [`0xa88F30D4b5F33A621A435f99a1d997Fa52f90c09`](https://basescan.org/address/0xa88F30D4b5F33A621A435f99a1d997Fa52f90c09) |
| `L_VAULT` | Vault | [`0xb2689994896cE5b73b4141E7A724581d414cAd81`](https://basescan.org/address/0xb2689994896cE5b73b4141E7A724581d414cAd81) |
| `S_VAULT_UTILS` | VaultUtils | [`0x12180108505230FD5698fE8175F9697a53f389ff`](https://basescan.org/address/0x12180108505230FD5698fE8175F9697a53f389ff) |
| `M_VAULT_UTILS` | VaultUtils | [`0xC1F589a742bB672585e043Ba1E4a6b60d35fAA13`](https://basescan.org/address/0xC1F589a742bB672585e043Ba1E4a6b60d35fAA13) |
| `L_VAULT_UTILS` | VaultUtils | [`0x6FabB8978a449A77bB1713A055cb79e8a916D80e`](https://basescan.org/address/0x6FabB8978a449A77bB1713A055cb79e8a916D80e) |
| `CONTROLLER` | Controller | [`0xfc61ba50AE7B9C4260C9f04631Ff28D5A2Fa4EB2`](https://basescan.org/address/0xfc61ba50AE7B9C4260C9f04631Ff28D5A2Fa4EB2) |
| `S_USDG` | USDG | [`0x77bA171EcFFdB7f1Ee5F5Fd2C028345B5c3CEF81`](https://basescan.org/address/0x77bA171EcFFdB7f1Ee5F5Fd2C028345B5c3CEF81) |
| `M_USDG` | USDG | [`0x86Da0CD1dCcd5504724188e53Beb55a172214067`](https://basescan.org/address/0x86Da0CD1dCcd5504724188e53Beb55a172214067) |
| `L_USDG` | USDG | [`0x761D2Bd4684bFc70EB4740b186129ec7eB08f880`](https://basescan.org/address/0x761D2Bd4684bFc70EB4740b186129ec7eB08f880) |
| `S_OLP` | OLP | [`0x5CA572Ebd1473858d4Fb91e52573450022a625d2`](https://basescan.org/address/0x5CA572Ebd1473858d4Fb91e52573450022a625d2) |
| `M_OLP` | OLP | [`0xaE9444667fBFDf79B82A203fcA4868Ef7CeeEF45`](https://basescan.org/address/0xaE9444667fBFDf79B82A203fcA4868Ef7CeeEF45) |
| `L_OLP` | OLP | [`0xA7F820af600221871Be838533696925020d25B73`](https://basescan.org/address/0xA7F820af600221871Be838533696925020d25B73) |
| `S_OLP_MANAGER` | OlpManager | [`0xCa32A46B7F95d227293Fea228B2212EF797ec338`](https://basescan.org/address/0xCa32A46B7F95d227293Fea228B2212EF797ec338) |
| `M_OLP_MANAGER` | OlpManager | [`0x1b5a053107C520E09248D8b24e169a4613892957`](https://basescan.org/address/0x1b5a053107C520E09248D8b24e169a4613892957) |
| `L_OLP_MANAGER` | OlpManager | [`0x4a0db9B000F2917f799E20e6eEBbd7791113947c`](https://basescan.org/address/0x4a0db9B000F2917f799E20e6eEBbd7791113947c) |
| `S_REWARD_TRACKER` | RewardTracker | [`0xEd089a7CC0eA5E62e0E4F0204FEd87F3C26F286B`](https://basescan.org/address/0xEd089a7CC0eA5E62e0E4F0204FEd87F3C26F286B) |
| `M_REWARD_TRACKER` | RewardTracker | [`0x212Ba97E9341C97B6E88B8c92dfCFC37B6950c17`](https://basescan.org/address/0x212Ba97E9341C97B6E88B8c92dfCFC37B6950c17) |
| `L_REWARD_TRACKER` | RewardTracker | [`0x465AdA83Fe637A8eb978bCDEc6525bBE4BAccD92`](https://basescan.org/address/0x465AdA83Fe637A8eb978bCDEc6525bBE4BAccD92) |
| `S_REWARD_DISTRIBUTOR` | RewardDistributor | [`0xDd9AA01dBc1dad45eDeCda7E3a5852bF191213e9`](https://basescan.org/address/0xDd9AA01dBc1dad45eDeCda7E3a5852bF191213e9) |
| `M_REWARD_DISTRIBUTOR` | RewardDistributor | [`0x9549084d4B3e005ceE346f42A77B49b0f356a584`](https://basescan.org/address/0x9549084d4B3e005ceE346f42A77B49b0f356a584) |
| `L_REWARD_DISTRIBUTOR` | RewardDistributor | [`0x639c3fa6E74eDAA3b3A864b1509d6a4E00980bb6`](https://basescan.org/address/0x639c3fa6E74eDAA3b3A864b1509d6a4E00980bb6) |
| `S_REWARD_ROUTER_V2` | RewardRouterV2 | [`0x6d5a85E6300Fe2452F1d84aeFb0681269A7eA6D0`](https://basescan.org/address/0x6d5a85E6300Fe2452F1d84aeFb0681269A7eA6D0) |
| `M_REWARD_ROUTER_V2` | RewardRouterV2 | [`0x7Ac576A8edCCaf717BD15852B645Ab0D8Bb13e26`](https://basescan.org/address/0x7Ac576A8edCCaf717BD15852B645Ab0D8Bb13e26) |
| `L_REWARD_ROUTER_V2` | RewardRouterV2 | [`0x6B9D16FE5DA5076137EB8Fc7eaDCf30ADeE82Be3`](https://basescan.org/address/0x6B9D16FE5DA5076137EB8Fc7eaDCf30ADeE82Be3) |
| `S_OLP_QUEUE` | OlpQueue | [`0x2f36a53a123426799a752dE9db0d0Fda3481e4D5`](https://basescan.org/address/0x2f36a53a123426799a752dE9db0d0Fda3481e4D5) |
| `M_OLP_QUEUE` | OlpQueue | [`0x3F992965F0E8DC7A11FbF34591040C66dF324678`](https://basescan.org/address/0x3F992965F0E8DC7A11FbF34591040C66dF324678) |
| `L_OLP_QUEUE` | OlpQueue | [`0xEE9269CA87969665D8719553dB7bBAfc8BB177CD`](https://basescan.org/address/0xEE9269CA87969665D8719553dB7bBAfc8BB177CD) |
| `POSITION_MANAGER` | PositionManager | [`0x83B04701B227B045CBBAF921377137fF595a54af`](https://basescan.org/address/0x83B04701B227B045CBBAF921377137fF595a54af) |
| `SETTLE_MANAGER` | SettleManager | [`0x81A58c7F737a18a8964F62A2C165675C1819E77C`](https://basescan.org/address/0x81A58c7F737a18a8964F62A2C165675C1819E77C) |
| `FEE_DISTRIBUTOR` | FeeDistributor | [`0x780b6b94C0FfCf8E659727CE421e976C1b6784Bc`](https://basescan.org/address/0x780b6b94C0FfCf8E659727CE421e976C1b6784Bc) |
| `BTC_OPTIONS_TOKEN` | OptionsToken | [`0xc399D89bd99B7b68026703482bb6A2B9c69cE444`](https://basescan.org/address/0xc399D89bd99B7b68026703482bb6A2B9c69cE444) |
| `ETH_OPTIONS_TOKEN` | OptionsToken | [`0x648DE615abD9339F5C85ed00cfD946C69BF858fA`](https://basescan.org/address/0x648DE615abD9339F5C85ed00cfD946C69BF858fA) |
| `FAST_PRICE_EVENTS` | FastPriceEvents | [`0xC78764f0ebf90B1e76fea753FEC810eBbeEf9922`](https://basescan.org/address/0xC78764f0ebf90B1e76fea753FEC810eBbeEf9922) |
| `FAST_PRICE_FEED` | FastPriceFeed | [`0xFd8fB8C96044cB35491f65F42edaE26047856bE9`](https://basescan.org/address/0xFd8fB8C96044cB35491f65F42edaE26047856bE9) |
| `POSITION_VALUE_FEED` | PositionValueFeed | [`0x6ad232A0dD0D26Dc54e1117e7b7Dc548BE4eB652`](https://basescan.org/address/0x6ad232A0dD0D26Dc54e1117e7b7Dc548BE4eB652) |
| `SETTLE_PRICE_FEED` | SettlePriceFeed | [`0xfd1Ca63B2b31ebaDDB17EbB7bCAcb5a834DaC3c6`](https://basescan.org/address/0xfd1Ca63B2b31ebaDDB17EbB7bCAcb5a834DaC3c6) |
| `SPOT_PRICE_FEED` | SpotPriceFeed | [`0x9eFCa77b626021f98342721Eba1a936137583b19`](https://basescan.org/address/0x9eFCa77b626021f98342721Eba1a936137583b19) |
| `PRIMARY_ORACLE` | BasePrimaryOracle | [`0xf78ea59667c31a0C2B77757A2C2ab5d980D08536`](https://basescan.org/address/0xf78ea59667c31a0C2B77757A2C2ab5d980D08536) |
| `VIEW_AGGREGATOR` | ViewAggregator | [`0x9060a53f764578230674074cbCa9Daa9fbCa85A8`](https://basescan.org/address/0x9060a53f764578230674074cbCa9Daa9fbCa85A8) |
| `REFERRAL` | Referral | [`0x321C9BaC0F88A84E942857377B5550e830431AF6`](https://basescan.org/address/0x321C9BaC0F88A84E942857377B5550e830431AF6) |
| `PROXY_ADMIN` | ProxyAdmin | [`0x182aA7Cb0Eab75E33ee861902B5C49Ae2dD0ce10`](https://basescan.org/address/0x182aA7Cb0Eab75E33ee861902B5C49Ae2dD0ce10) |
| `GOVERNANCE_SAFE` | SafeProxy | [`0x636CDdd2F8b18193Fea67e46F904a92706407316`](https://basescan.org/address/0x636CDdd2F8b18193Fea67e46F904a92706407316) |

## Existing external tokens

| Token | Address | Decimals |
| --- | --- | ---: |
| WBTC | [`0x0555E30da8f98308EdB960aa94C0Db47230d2B9c`](https://basescan.org/address/0x0555E30da8f98308EdB960aa94C0Db47230d2B9c) | 8 |
| WETH | [`0x4200000000000000000000000000000000000006`](https://basescan.org/address/0x4200000000000000000000000000000000000006) | 18 |
| USDC | [`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`](https://basescan.org/address/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) | 6 |

## Source and verification

All 25 protocol implementations and all 21 direct ERC-20 identifiers match the
standalone build, including metadata. The two newer OptionsToken proxy shells
(SOXL and KDEF) also match the standalone OpenZeppelin TransparentUpgradeableProxy
artifact. The other 63 proxy shells and ProxyAdmin match the published
[TransparentUpgradeableProxy](https://unpkg.com/@openzeppelin/upgrades-core@1.40.0/artifacts/@openzeppelin/contracts/proxy/transparent/TransparentUpgradeableProxy.sol/TransparentUpgradeableProxy.json)
and [ProxyAdmin](https://unpkg.com/@openzeppelin/upgrades-core@1.40.0/artifacts/@openzeppelin/contracts/proxy/transparent/ProxyAdmin.sol/ProxyAdmin.json)
artifacts in `@openzeppelin/upgrades-core` 1.40.0.

BaseScan shows source for all 118 addresses. It records 31 direct exact matches,
one genesis bytecode match and 86 links to verified source at another address.
Sourcify records 87 exact creation and runtime matches, 10 other matches and
21 addresses without a match. The [verification report](../deployments/source-verification.json)
identifies the result for every address, including the Safe singleton and external
USDC implementation. Explorer status was checked on 2026-12-06 KST.

The transaction list covers the current implementation deployments and the governance
upgrade. The complete original bootstrap history, live price freshness, order
execution and funded settlement were outside this check.
