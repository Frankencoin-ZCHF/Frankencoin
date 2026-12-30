import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import {
  FrankencoinRateProvider,
  CompositeZCHFUSDProvider,
  TestPriceFeed,
} from "../typechain";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("CompositeZCHFUSDProvider", () => {
  let marketMaker: HardhatEthersSigner;
  let zchfChf: FrankencoinRateProvider;
  let chfUsd: TestPriceFeed;
  let provider: CompositeZCHFUSDProvider;

  const deployFeed = async (description: string, decimals: number, price: bigint) =>
    (await ethers.getContractFactory("TestPriceFeed")).deploy(description, decimals, price);

  const deployProvider = async (feed: TestPriceFeed) =>
    (await ethers.getContractFactory("CompositeZCHFUSDProvider")).deploy(
      await zchfChf.getAddress(),
      await feed.getAddress()
    );

  beforeEach(async () => {
    [, marketMaker] = await ethers.getSigners();
    zchfChf = await (
      await ethers.getContractFactory("FrankencoinRateProvider")
    ).deploy(marketMaker.address);
    chfUsd = await deployFeed("CHF / USD", 8, 115713955n);
    provider = await deployProvider(chfUsd);
  });

  it("scales the feed price to 18 decimals", async () => {
    expect(await provider.getRate()).to.equal(ethers.parseEther("1.15713955"));
  });

  it("multiplies the two rates and follows both", async () => {
    await zchfChf.connect(marketMaker).reportRate(ethers.parseEther("0.99"));
    expect(await provider.getRate()).to.equal(ethers.parseEther("1.1455681545"));
    await chfUsd.setPrice(120000000n);
    expect(await provider.getRate()).to.equal(ethers.parseEther("1.188"));
  });

  it("works with a median rate provider as source", async () => {
    const factory = await ethers.getContractFactory("FrankencoinRateProvider");
    const sources = [zchfChf, await factory.deploy(marketMaker.address), await factory.deploy(marketMaker.address)];
    const [a, b, c] = await Promise.all(sources.map((s) => s.getAddress()));
    const median = await (await ethers.getContractFactory("MedianRateProvider")).deploy(a, b, c);
    const composite = await (
      await ethers.getContractFactory("CompositeZCHFUSDProvider")
    ).deploy(await median.getAddress(), await chfUsd.getAddress());

    await sources[0].connect(marketMaker).reportRate(ethers.parseEther("0.5"));
    expect(await composite.getRate()).to.equal(ethers.parseEther("1.15713955"));
    await sources[1].connect(marketMaker).reportRate(ethers.parseEther("0.99"));
    expect(await composite.getRate()).to.equal(ethers.parseEther("1.1455681545"));
  });

  it("supports feeds with other decimals", async () => {
    const feed = await deployFeed("CHF / USD", 18, ethers.parseEther("1.2"));
    expect(await (await deployProvider(feed)).getRate()).to.equal(ethers.parseEther("1.2"));
  });

  it("returns the older of the two timestamps", async () => {
    await time.increase(3600);
    await zchfChf.connect(marketMaker).reportRate(ethers.parseEther("1"));
    const [, , , feedUpdated] = await chfUsd.latestRoundData();
    expect(await provider.lastUpdated()).to.equal(feedUpdated);

    await time.increase(3600);
    await chfUsd.setPrice(115713955n);
    expect(await provider.lastUpdated()).to.equal(await zchfChf.lastUpdated());
  });

  it("rejects zero and negative feed prices", async () => {
    for (const price of [0n, -1n]) {
      await chfUsd.setPrice(price);
      await expect(provider.getRate())
        .to.be.revertedWithCustomError(provider, "InvalidPrice")
        .withArgs(price);
    }
  });

  it("cannot be deployed with the wrong feed", async () => {
    const feed = await deployFeed("EUR / USD", 8, 117000000n);
    await expect(deployProvider(feed))
      .to.be.revertedWithCustomError(provider, "UnexpectedFeed")
      .withArgs("EUR / USD");
  });
});
