import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { FrankencoinRateProvider, MedianRateProvider } from "../typechain";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("MedianRateProvider", () => {
  let reporters: HardhatEthersSigner[];
  let sources: FrankencoinRateProvider[];
  let provider: MedianRateProvider;

  const deployMedian = async (selection: FrankencoinRateProvider[]) => {
    const [a, b, c] = await Promise.all(selection.map((s) => s.getAddress()));
    return (await ethers.getContractFactory("MedianRateProvider")).deploy(a, b, c);
  };

  const report = (index: number, rate: string) =>
    sources[index].connect(reporters[index]).reportRate(ethers.parseEther(rate));

  beforeEach(async () => {
    reporters = (await ethers.getSigners()).slice(1, 4);
    const factory = await ethers.getContractFactory("FrankencoinRateProvider");
    sources = [];
    for (const reporter of reporters) sources.push(await factory.deploy(reporter.address));
    provider = await deployMedian(sources);
  });

  it("starts at 1.00", async () => {
    expect(await provider.getRate()).to.equal(ethers.parseEther("1"));
  });

  it("returns the middle rate for every order and for ties", async () => {
    const cases = [
      ["0.97", "0.98", "0.99"],
      ["0.97", "0.99", "0.98"],
      ["0.98", "0.97", "0.99"],
      ["0.98", "0.99", "0.97"],
      ["0.99", "0.97", "0.98"],
      ["0.99", "0.98", "0.97"],
      ["0.98", "0.98", "0.5"],
      ["0.98", "1.5", "0.98"],
      ["0.5", "0.98", "0.98"],
      ["0.98", "0.98", "0.98"],
    ];
    for (const rates of cases) {
      for (let i = 0; i < 3; i++) await report(i, rates[i]);
      expect(await provider.getRate(), rates.join()).to.equal(ethers.parseEther("0.98"));
    }
  });

  it("is not moved by a single source, but by two", async () => {
    for (const rate of ["0.000001", "1000000"]) {
      await report(0, rate);
      expect(await provider.getRate()).to.equal(ethers.parseEther("1"));
    }
    await report(0, "0.9");
    await report(1, "0.91");
    expect(await provider.getRate()).to.equal(ethers.parseEther("0.91"));
  });

  it("is only as recent as the second most recent source", async () => {
    const start = await sources[1].lastUpdated();
    expect(await provider.lastUpdated()).to.equal(start);

    await time.increase(3600);
    await report(2, "1");
    expect(await provider.lastUpdated()).to.equal(await sources[1].lastUpdated());

    // a heartbeat counts as an update
    await time.increase(3600);
    await sources[0].connect(reporters[0]).setConfirmer(reporters[1].address);
    await sources[0].connect(reporters[1]).heartbeat();
    expect(await provider.lastUpdated()).to.equal(await sources[2].lastUpdated());
  });

  it("requires three different sources", async () => {
    const [a, b] = sources;
    for (const selection of [[a, a, b], [a, b, a], [b, a, a]]) {
      await expect(deployMedian(selection)).to.be.revertedWithCustomError(provider, "DuplicateSource");
    }
  });
});
