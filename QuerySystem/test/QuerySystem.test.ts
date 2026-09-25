import { expect } from "chai";
import { ethers } from "hardhat";

describe("QuerySystem Contract", function () {
    let querySystem: any;
    let owner: any;
    let facultyMember: any;
    let nonFaculty: any;

    beforeEach(async function () {
        const QuerySystem = await ethers.getContractFactory("QuerySystem");
        querySystem = await QuerySystem.deploy();
        await querySystem.deployed();

        [owner, facultyMember, nonFaculty] = await ethers.getSigners();
        await querySystem.addFaculty(facultyMember.address);
    });

    describe("Creating Queries", function () {
        it("should create a query successfully", async function () {
            const queryText = "What is the purpose of this contract?";
            const tx = await querySystem.createQuery(queryText);
            await tx.wait();

            const queryCount = await querySystem.getQueryCount();
            const query = await querySystem.getQuery(queryCount);

            expect(query.id).to.equal(1);
            expect(query.creator).to.equal(owner.address);
            expect(query.queryText).to.equal(queryText);
            expect(query.status).to.equal(0); // Status.Open
        });

        it("should not allow empty queries", async function () {
            await expect(querySystem.createQuery("")).to.be.revertedWith("Query cannot be empty");
        });
    });

    describe("Resolving Queries", function () {
        beforeEach(async function () {
            await querySystem.createQuery("What is the purpose of this contract?");
        });

        it("should resolve a query successfully", async function () {
            const queryCount = await querySystem.getQueryCount();
            const answer = "This contract is for managing queries.";

            const tx = await querySystem.connect(facultyMember).resolveQuery(queryCount, answer);
            await tx.wait();

            const query = await querySystem.getQuery(queryCount);
            expect(query.status).to.equal(1); // Status.Resolved
            expect(query.answer).to.equal(answer);
            expect(query.resolver).to.equal(facultyMember.address);
        });

        it("should not allow non-faculty to resolve queries", async function () {
            const queryCount = await querySystem.getQueryCount();
            await expect(querySystem.connect(nonFaculty).resolveQuery(queryCount, "Answer")).to.be.revertedWith("Only faculty can resolve queries");
        });

        it("should not allow resolving an already resolved query", async function () {
            const queryCount = await querySystem.getQueryCount();
            const answer = "This contract is for managing queries.";
            await querySystem.connect(facultyMember).resolveQuery(queryCount, answer);

            await expect(querySystem.connect(facultyMember).resolveQuery(queryCount, "Another answer")).to.be.revertedWith("Query already resolved");
        });
    });

    describe("Managing Faculty", function () {
        it("should allow the owner to add faculty", async function () {
            await querySystem.addFaculty(nonFaculty.address);
            expect(await querySystem.isFaculty(nonFaculty.address)).to.be.true;
        });

        it("should allow the owner to remove faculty", async function () {
            await querySystem.addFaculty(nonFaculty.address);
            await querySystem.removeFaculty(nonFaculty.address);
            expect(await querySystem.isFaculty(nonFaculty.address)).to.be.false;
        });

        it("should not allow non-owner to add faculty", async function () {
            await expect(querySystem.connect(nonFaculty).addFaculty(nonFaculty.address)).to.be.revertedWith("Only owner can perform this action");
        });
    });
});