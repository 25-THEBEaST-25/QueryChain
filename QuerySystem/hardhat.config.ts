import { HardhatUserConfig } from "hardhat/config";
import "@nomiclabs/hardhat-waffle";

const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    // Configure your networks here
    // Example:
    // rinkeby: {
    //   url: "https://rinkeby.infura.io/v3/YOUR_INFURA_PROJECT_ID",
    //   accounts: ["0xYOUR_PRIVATE_KEY"],
    // },
  },
};

export default config;