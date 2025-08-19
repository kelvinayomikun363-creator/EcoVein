# EcoVein
A blockchain-powered platform for transparent tracking and incentivization of sustainable agricultural practices, ensuring verifiable provenance for niche crops and rewarding farmers for eco-friendly methods — all on-chain.

---

## Overview
EcoVein leverages Web3 to address transparency and trust issues in niche agricultural supply chains (e.g., organic coffee, rare herbs, or heirloom grains). By using blockchain, it ensures immutable records of crop provenance and rewards farmers for adopting sustainable practices. The platform consists of four main smart contracts built with Clarity, forming a decentralized, transparent, and incentivized ecosystem for farmers, buyers, and consumers.

1. **Crop Provenance Contract** – Tracks crop origin and journey from farm to market.
2. **Sustainability Rewards Contract** – Distributes tokens to farmers for verified sustainable practices.
3. **Governance DAO Contract** – Enables stakeholders to vote on platform rules and reward criteria.
4. **Oracle Integration Contract** – Connects with off-chain IoT and certification data for verification.

---

## Features
- **Transparent crop tracking** with immutable records of origin, harvest, and certifications.
- **Sustainability incentives** for farmers adopting eco-friendly methods, verified via IoT or third-party audits.
- **Decentralized governance** for setting platform standards and reward distribution rules.
- **Real-time data integration** via oracles for soil quality, water usage, and certification updates.
- **Consumer trust** through QR codes linking to on-chain provenance data.

---

## Smart Contracts

### Crop Provenance Contract
- Records crop details (e.g., farm location, harvest date, certifications) on-chain.
- Tracks supply chain steps (e.g., processing, shipping) with immutable timestamps.
- Provides public query functions for consumers to verify provenance via QR codes.

### Sustainability Rewards Contract
- Distributes platform-specific tokens to farmers for verified sustainable practices.
- Integrates with Oracle Contract for IoT-based verification (e.g., soil sensors, water usage).
- Manages reward pools and payout schedules based on governance rules.

### Governance DAO Contract
- Enables token-weighted voting for farmers, buyers, and consumers on platform policies.
- Manages proposals for sustainability criteria and reward distribution adjustments.
- Ensures quorum and voting period enforcement for fair decision-making.

### Oracle Integration Contract
- Connects to off-chain data sources (e.g., IoT soil sensors, certification bodies).
- Verifies sustainability metrics and updates on-chain records securely.
- Handles data feeds for real-time supply chain and environmental tracking.

---

## Installation
1. Install [Clarinet CLI](https://docs.hiro.so/clarinet/getting-started).
2. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/ecovein.git
   ```
3. Run tests:
   ```bash
   npm test
   ```
4. Deploy contracts:
   ```bash
   clarinet deploy
   ```

---

## Usage
Each smart contract operates independently but integrates with others for a complete agricultural transparency and incentivization ecosystem. Refer to individual contract documentation for function calls, parameters, and usage examples.

---

## License
MIT License

