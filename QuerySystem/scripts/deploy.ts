import { ethers } from "hardhat";

async function main() {
    const QuerySystem = await ethers.getContractFactory("QuerySystem");
    const querySystem = await QuerySystem.deploy();

    await querySystem.deployed();

    console.log("QuerySystem deployed to:", querySystem.address);
}

// Execute the deployment script
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });