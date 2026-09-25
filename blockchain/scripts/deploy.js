import { Web3 } from "web3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const web3 = new Web3("http://127.0.0.1:8545");

const artifactPath = path.join(
  __dirname,
  "../artifacts/contracts/QuerySystem.sol/QuerySystem.json"
);

const artifact = JSON.parse(
  fs.readFileSync(artifactPath, "utf8")
);

const abi = artifact.abi;
const bytecode = artifact.bytecode;

const accounts = await web3.eth.getAccounts();

console.log("Using account:", accounts[0]);

const contract = new web3.eth.Contract(abi);

const deployed = await contract
  .deploy({
    data: bytecode,
  })
  .send({
    from: accounts[0],
    gas: 5000000,
  });

console.log(
  "QuerySystem deployed at:",
  deployed.options.address
);