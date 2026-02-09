// Import the smart contract artifact
const Election = artifacts.require("Election");

contract("Election", (accounts) => {
  let electionInstance;

  before(async () => {
    // Deploy the smart contract before running the tests
    electionInstance = await Election.new();
  });

  it("should initialize admin to contract deployer", async () => {
    const admin = await electionInstance.getAdmin();
    assert.equal(admin, accounts[0]);
  });

  it("should add a candidate", async () => {
    await electionInstance.addCandidate("Candidate 1", "Slogan 1");
    const totalCandidate = await electionInstance.getTotalCandidate();
    assert.equal(totalCandidate, 1);
  });

  it("should set election details", async () => {
    await electionInstance.setElectionDetails(
      "Admin Name",
      "admin@example.com",
      "Admin Title",
      "Election Title",
      "Organization Title"
    );
    const electionDetails = await electionInstance.getElectionDetails();
    assert.equal(electionDetails[0], "Admin Name");
    assert.equal(electionDetails[1], "admin@example.com");
    assert.equal(electionDetails[2], "Admin Title");
    assert.equal(electionDetails[3], "Election Title");
    assert.equal(electionDetails[4], "Organization Title");
  });

  it("should register a voter", async () => {
    await electionInstance.registerAsVoter("Voter 1", "1234567890", {
      from: accounts[1],
    });
    const totalVoter = await electionInstance.getTotalVoter();
    const voterDetails = await electionInstance.voterDetails(accounts[1]);
    assert.equal(totalVoter, 1);
    assert.equal(voterDetails.isRegistered, true);
  });

  it("should verify a voter", async () => {
    await electionInstance.verifyVoter(true, accounts[1]);
    const voterDetails = await electionInstance.voterDetails(accounts[1]);
    assert.equal(voterDetails.isVerified, true);
  });

  it("should allow a verified voter to vote", async () => {
    const candidateId = 0;
    await electionInstance.vote(candidateId, { from: accounts[1] });
    const candidateDetails = await electionInstance.candidateDetails(
      candidateId
    );
    const voterDetails = await electionInstance.voterDetails(accounts[1]);
    assert.equal(candidateDetails.voteCount, 1);
    assert.equal(voterDetails.hasVoted, true);
  });

  it("should end the election", async () => {
    await electionInstance.endElection();
    const end = await electionInstance.getEnd();
    assert.equal(end, true);
  });
});
