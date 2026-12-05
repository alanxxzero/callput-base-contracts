# Snapshot verification

2026-12-06. The [source manifest](../../SOURCE.json) pins CallPut commit
`758dfb0b4f20e5ebadbd72ff0a0285cb776a6513`. Of 118 published Solidity files,
115 exactly match that tree. The BasePositionManager and PositionManager files
combine commit `0cf882bd463ff97ccfaff268e568fd967d341532` with the deployed
permission changes. `Utils.base.sol` matches `Utils.sol` from that historical
revision byte-for-byte.

## Build result

The locked npm dependencies and local solc 0.8.16 compiled both Hardhat groups
successfully with the optimizer enabled (10 runs), via IR and the London target.
Hardhat reported 123 source units in the current job and 39 in the historical job,
including shared dependencies. Existing Solidity warnings were retained.

The historical job supplies `Utils.base.sol` at the original `contracts/Utils.sol`
compiler path. VaultPriceFeed, VaultUtils, Controller, PositionManager and
SettleManager match their complete historical runtime with that dependency. The
twenty other live implementations use the current build. All 25 implementation
artifacts match every byte returned by `eth_getCode` at the snapshot block.

The [deployment record](../base-mainnet-deployment.md) identifies the checked
block, receipts and shell artifacts. The
[comparison](../changes-since-giwa.md) describes the file changes relative to the
public source snapshots. No funded mainnet transaction was part of verification.

## Explorer verification

On 2026-12-06 KST, BaseScan showed directly verified source for all 25 protocol
implementations and the SOXL OptionsToken proxy shell. The KDEF shell linked to
SOXL’s verified source. Sourcify reported exact creation and runtime matches for
all 27. The [per-address report](../../deployments/source-verification.json)
records both explorers’ results and check times for all 118 addresses.
