# QueryChain

An **experimental / learning** blockchain project: an on-chain "query system" where users submit
queries that designated faculty members can resolve, with the owner managing the faculty list. It
pairs a Solidity smart contract with a React frontend.

> Status: experimental. Deployed to a test network for demonstration; **not** audited or intended
> for production/mainnet use. See the known limitations below before running it.

## Repository structure

| Path | What it is |
|------|------------|
| [`QuerySystem/`](QuerySystem/) | The developed Hardhat project — the `QuerySystem.sol` contract, its tests (`test/QuerySystem.test.ts`), the deploy script, and config. Start here. |
| [`blockchain/`](blockchain/) | An earlier, minimal Hardhat scaffold containing an **identical copy** of `QuerySystem.sol` but no tests. Kept for now; a candidate for consolidation into `QuerySystem/` (see below). |
| [`frontend/`](frontend/) | React + Vite UI that talks to the deployed contract (address in `frontend/src/contract.js`). |

## Contract capabilities

- Create queries (stored on-chain with a unique id, status and timestamps).
- Resolve queries (authorized faculty provide answers).
- Manage faculty (owner adds/removes authorized resolvers).

## Known limitations

- **The contract test harness does not run as-is.** `QuerySystem/hardhat.config.ts` imports
  `@nomiclabs/hardhat-waffle`, which is not declared in `package.json`, so `npx hardhat test`
  fails with `Cannot find module '@nomiclabs/hardhat-waffle'`. Running the tests requires restoring
  the legacy Waffle + ethers v5 toolchain (or migrating the config/tests to the current
  `hardhat-toolbox`). Tracked as future work.
- **`QuerySystem/` and `blockchain/` duplicate the same contract.** Consolidating to a single
  Hardhat project would remove the drift risk.
- No open-source license file yet.

## Getting started (frontend)

```bash
cd frontend
npm install
npm run dev
```
