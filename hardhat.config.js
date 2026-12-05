const {subtask} = require('hardhat/config');
const {
  TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD,
  TASK_COMPILE_SOLIDITY_GET_SOURCE_PATHS,
  TASK_COMPILE_SOLIDITY_READ_FILE,
} = require('hardhat/builtin-tasks/task-names');
const fs = require('node:fs');
const path = require('node:path');
const solc = require('solc');

// These five implementations shipped with a different Utils.sol at the same source path.
const historical = process.env.CALLPUT_SOURCE_GROUP === 'historical';
const historicalRoots = new Set([
  'contracts/oracles/VaultPriceFeed.sol', 'contracts/VaultUtils.sol',
  'contracts/Controller.sol', 'contracts/PositionManager.sol', 'contracts/SettleManager.sol',
]);
const historicalUtils = path.join(__dirname, 'contracts', 'Utils.base.sol');
subtask(TASK_COMPILE_SOLIDITY_GET_SOURCE_PATHS).setAction(async (args, hre, runSuper) => {
  const files = await runSuper(args);
  return files.filter(file => {
    const name = path.relative(__dirname, file).split(path.sep).join('/');
    return file !== historicalUtils && name !== 'contracts/BasePositionManager.sol' &&
      historicalRoots.has(name) === historical;
  });
});
subtask(TASK_COMPILE_SOLIDITY_READ_FILE).setAction(async (args, hre, runSuper) => {
  if (historical && args.absolutePath === path.join(__dirname, 'contracts', 'Utils.sol')) {
    return fs.readFileSync(historicalUtils, 'utf8');
  }
  return runSuper(args);
});

// Use the npm-locked compiler, without a separate compiler download.
// https://v2.hardhat.org/hardhat-runner/docs/other-guides/using-custom-solc
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(async ({solcVersion}, _hre, runSuper) => {
  if (solcVersion !== '0.8.16') return runSuper();
  if (!solc.version().startsWith('0.8.16+commit.07a7930e')) {
    throw new Error('Expected the pinned Solidity 0.8.16 compiler; run npm ci.');
  }
  return {
    compilerPath: require.resolve('solc/soljson.js'),
    isSolcJs: true,
    version: solcVersion,
    longVersion: solc.version(),
  };
});

// Build-only configuration: no target network, deployment account or secrets.
module.exports = {
  paths: {
    artifacts: historical ? 'artifacts/historical' : 'artifacts/current',
    cache: historical ? 'cache/historical' : 'cache/current',
  },
  solidity: {
    version: '0.8.16',
    settings: {
      optimizer: {enabled: true, runs: 10},
      viaIR: true,
      evmVersion: 'london',
    },
  },
};
