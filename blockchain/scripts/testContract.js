import { Web3 } from "web3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to Ganache
const web3 = new Web3("http://127.0.0.1:8545");

// Load contract artifact
const artifactPath = path.join(
  __dirname,
  "../artifacts/contracts/QuerySystem.sol/QuerySystem.json"
);

const artifact = JSON.parse(
  fs.readFileSync(artifactPath, "utf8")
);

// Your deployed contract address
const contractAddress = "0xD9Fa3d734Ea089564812d68a413bbAE8b6FAF45D";

const contract = new web3.eth.Contract(
  artifact.abi,
  contractAddress
);

// Get Ganache accounts
const accounts = await web3.eth.getAccounts();

console.log("Using account:", accounts[0]);

// Submit a test query
const queryText =
  "When is the BE project evaluation?";

console.log("Submitting query...");

const transaction = await contract.methods
  .createQuery(queryText)
  .send({
    from: accounts[0],
    gas: 500000
  });

console.log("Transaction successful!");
console.log("Transaction hash:", transaction.transactionHash);

// Check query count
const count = await contract.methods
  .getQueryCount()
  .call();

console.log("Current query count:", count.toString());

// Read the newly created query
const query = await contract.methods
  .getQuery(1)
  .call();

console.log("Query details:");
console.log(query);