// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title StudentResultVerification
 * @dev Smart contract for GM University Blockchain-Based Student Result Verification System
 * Stores cryptographic hashes of canonical student result sheets to guarantee immutability & authenticity.
 */
contract StudentResultVerification {
    address public universityAdmin;

    struct ResultRecord {
        string resultId;
        string studentUSN;
        uint8 semester;
        string academicYear;
        string resultHash;
        uint256 timestamp;
        address issuer;
        bool isRevoked;
        string revocationReason;
        uint256 revokedTimestamp;
    }

    // Mapping from resultId => ResultRecord
    mapping(string => ResultRecord) private results;
    // Mapping from resultHash => resultId for fast inverse lookup
    mapping(string => string) private hashToResultId;
    
    // Array of all registered result IDs for enumeration
    string[] public resultIds;

    // Events
    event ResultRegistered(
        string indexed resultId,
        string indexed studentUSN,
        string resultHash,
        address indexed issuer,
        uint256 timestamp
    );

    event ResultVerified(
        string indexed resultId,
        string resultHash,
        bool isAuthentic,
        bool isRevoked,
        uint256 timestamp
    );

    event ResultRevoked(
        string indexed resultId,
        string reason,
        address indexed revokedBy,
        uint256 timestamp
    );

    event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);

    modifier onlyOwner() {
        require(msg.sender == universityAdmin, "GMU Blockchain: Only authorized University Admin can call this");
        _;
    }

    constructor() {
        universityAdmin = msg.sender;
    }

    /**
     * @dev Register a new examination result hash on the blockchain.
     */
    function registerResult(
        string memory _resultId,
        string memory _studentUSN,
        uint8 _semester,
        string memory _academicYear,
        string memory _resultHash
    ) public onlyOwner returns (bool) {
        require(bytes(_resultId).length > 0, "Result ID cannot be empty");
        require(bytes(_studentUSN).length > 0, "USN cannot be empty");
        require(bytes(_resultHash).length > 0, "Result hash cannot be empty");
        require(results[_resultId].timestamp == 0, "Result ID already registered on blockchain");

        ResultRecord memory newRecord = ResultRecord({
            resultId: _resultId,
            studentUSN: _studentUSN,
            semester: _semester,
            academicYear: _academicYear,
            resultHash: _resultHash,
            timestamp: block.timestamp,
            issuer: msg.sender,
            isRevoked: false,
            revocationReason: "",
            revokedTimestamp: 0
        });

        results[_resultId] = newRecord;
        hashToResultId[_resultHash] = _resultId;
        resultIds.push(_resultId);

        emit ResultRegistered(_resultId, _studentUSN, _resultHash, msg.sender, block.timestamp);
        return true;
    }

    /**
     * @dev Verify if a provided result hash matches the immutable blockchain record.
     */
    function verifyResult(string memory _resultId, string memory _providedHash) 
        public 
        returns (bool isValid, bool isRevoked, string memory currentHash, uint256 timestamp) 
    {
        ResultRecord memory record = results[_resultId];
        
        require(record.timestamp > 0, "Result record not found on blockchain");

        bool hashMatches = keccak256(bytes(record.resultHash)) == keccak256(bytes(_providedHash));
        
        emit ResultVerified(_resultId, record.resultHash, hashMatches && !record.isRevoked, record.isRevoked, block.timestamp);

        return (hashMatches, record.isRevoked, record.resultHash, record.timestamp);
    }

    /**
     * @dev Get result record details by Result ID.
     */
    function getResult(string memory _resultId) public view returns (
        string memory resultId,
        string memory studentUSN,
        uint8 semester,
        string memory academicYear,
        string memory resultHash,
        uint256 timestamp,
        address issuer,
        bool isRevoked,
        string memory revocationReason,
        uint256 revokedTimestamp
    ) {
        ResultRecord memory record = results[_resultId];
        require(record.timestamp > 0, "Result record not found on blockchain");

        return (
            record.resultId,
            record.studentUSN,
            record.semester,
            record.academicYear,
            record.resultHash,
            record.timestamp,
            record.issuer,
            record.isRevoked,
            record.revocationReason,
            record.revokedTimestamp
        );
    }

    /**
     * @dev Revoke a result on blockchain without destroying historical record (Immutability preserved).
     */
    function revokeResult(string memory _resultId, string memory _reason) public onlyOwner returns (bool) {
        require(results[_resultId].timestamp > 0, "Result record not found");
        require(!results[_resultId].isRevoked, "Result is already revoked");

        results[_resultId].isRevoked = true;
        results[_resultId].revocationReason = _reason;
        results[_resultId].revokedTimestamp = block.timestamp;

        emit ResultRevoked(_resultId, _reason, msg.sender, block.timestamp);
        return true;
    }

    /**
     * @dev Get total number of registered results.
     */
    function getResultCount() public view returns (uint256) {
        return resultIds.length;
    }

    /**
     * @dev Get all result IDs registered on contract.
     */
    function getAllResultIds() public view returns (string[] memory) {
        return resultIds;
    }

    /**
     * @dev Transfer admin ownership.
     */
    function transferAdmin(address _newAdmin) public onlyOwner {
        require(_newAdmin != address(0), "Invalid address");
        emit AdminTransferred(universityAdmin, _newAdmin);
        universityAdmin = _newAdmin;
    }
}
