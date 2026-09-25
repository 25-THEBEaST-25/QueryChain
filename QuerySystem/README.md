# QuerySystem

## Overview
The QuerySystem is a Solidity smart contract designed to facilitate the creation and resolution of queries. It allows users to submit queries, which can then be resolved by designated faculty members. The contract maintains a record of all queries, their statuses, and the responses provided.

## Features
- **Create Queries**: Users can submit queries that are stored on the blockchain.
- **Resolve Queries**: Faculty members can provide answers to open queries.
- **Manage Faculty**: The contract owner can add or remove faculty members who are authorized to resolve queries.
- **Query Tracking**: Each query has a unique ID, status, and timestamps for creation and resolution.

## Files
- **contracts/QuerySystem.sol**: Contains the `QuerySystem` smart contract with all functionalities.
- **test/QuerySystem.test.ts**: Includes test cases to ensure the contract behaves as expected.
- **scripts/deploy.ts**: Script for deploying the `QuerySystem` contract to a blockchain network.
- **hardhat.config.ts**: Configuration file for Hardhat, specifying network settings and compiler options.
- **package.json**: Lists project dependencies and scripts for building and testing.
- **tsconfig.json**: TypeScript configuration file for compiling the project.
- **.gitignore**: Specifies files and directories to be ignored by Git.

## Setup Instructions
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd QuerySystem
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Compile the smart contract:
   ```
   npx hardhat compile
   ```
5. Deploy the contract:
   ```
   npx hardhat run scripts/deploy.ts --network <network-name>
   ```

## Usage
After deploying the contract, users can interact with it through a frontend application or directly via scripts. Faculty members can resolve queries using their authorized addresses.

## License
This project is licensed under the MIT License.