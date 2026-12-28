import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { FrankencoinRateProvider } from "../typechain";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("FrankencoinRateProvider", () => {
  let deployer: HardhatEthersSigner;
  let marketMaker: HardhatEthersSigner;
  let alice: HardhatEthersSigner;
  let provider: FrankencoinRateProvider;

  const INITIAL = ethers.parseEther("1");

  beforeEach(async () => {
    [deployer, marketMaker, alice] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("FrankencoinRateProvider");
    provider = await factory.deploy(marketMaker.address);
  });

  it("starts with the market maker as owner and a rate of 1.00", async () => {
    expect(await provider.owner()).to.equal(marketMaker.address);
    expect(await provider.getRate()).to.equal(INITIAL);
    expect(await provider.lastUpdated()).to.equal(await time.latest());
  });

  it("lets the market maker report a rate", async () => {
    const rate = ethers.parseEther("0.998");
    await time.increase(3600);
    await expect(provider.connect(marketMaker).reportRate(rate))
      .to.emit(provider, "RateReported")
      .withArgs(rate);
    expect(await provider.getRate()).to.equal(rate);
    expect(await provider.lastUpdated()).to.equal(await time.latest());
  });

  it("rejects reports from anyone else, including the deployer", async () => {
    for (const signer of [deployer, alice]) {
      await expect(
        provider.connect(signer).reportRate(INITIAL)
      ).to.be.revertedWithCustomError(provider, "NotOwner");
    }
  });

  it("rejects zero and overflowing rates", async () => {
    for (const rate of [0n, 2n ** 192n]) {
      await expect(provider.connect(marketMaker).reportRate(rate))
        .to.be.revertedWithCustomError(provider, "InvalidRate")
        .withArgs(rate);
    }
    expect(await provider.getRate()).to.equal(INITIAL);
  });

  it("moves the reporting right along with the ownership", async () => {
    const rate = ethers.parseEther("1.001");
    await provider.connect(marketMaker).transferOwnership(alice.address);
    await expect(
      provider.connect(marketMaker).reportRate(rate)
    ).to.be.revertedWithCustomError(provider, "NotOwner");
    await provider.connect(alice).reportRate(rate);
    expect(await provider.getRate()).to.equal(rate);
  });

  it("lets the confirmer refresh the timestamp without changing the rate", async () => {
    const rate = ethers.parseEther("0.998");
    await provider.connect(marketMaker).reportRate(rate);
    await provider.connect(marketMaker).setConfirmer(alice.address);
    await time.increase(3600);
    await expect(provider.connect(alice).heartbeat())
      .to.emit(provider, "RateReported")
      .withArgs(rate);
    expect(await provider.getRate()).to.equal(rate);
    expect(await provider.lastUpdated()).to.equal(await time.latest());
  });

  it("emits an event when the confirmer changes", async () => {
    await expect(provider.connect(marketMaker).setConfirmer(alice.address))
      .to.emit(provider, "ConfirmerChanged")
      .withArgs(ethers.ZeroAddress, alice.address);
    await expect(provider.connect(marketMaker).setConfirmer(ethers.ZeroAddress))
      .to.emit(provider, "ConfirmerChanged")
      .withArgs(alice.address, ethers.ZeroAddress);
  });

  it("does not let the confirmer report rates or appoint a confirmer", async () => {
    await provider.connect(marketMaker).setConfirmer(alice.address);
    await expect(
      provider.connect(alice).reportRate(INITIAL)
    ).to.be.revertedWithCustomError(provider, "NotOwner");
    await expect(
      provider.connect(alice).setConfirmer(deployer.address)
    ).to.be.revertedWithCustomError(provider, "NotOwner");
  });

  it("rejects heartbeats from others and from a removed confirmer", async () => {
    await expect(
      provider.connect(alice).heartbeat()
    ).to.be.revertedWithCustomError(provider, "Unauthorized");
    await provider.connect(marketMaker).setConfirmer(alice.address);
    await provider.connect(alice).heartbeat();
    await provider.connect(marketMaker).setConfirmer(ethers.ZeroAddress);
    await expect(
      provider.connect(alice).heartbeat()
    ).to.be.revertedWithCustomError(provider, "Unauthorized");
  });
});
