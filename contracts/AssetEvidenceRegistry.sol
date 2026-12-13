// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ELEVAT Asset Evidence Registry
/// @notice Anchors hashes of off-chain asset evidence; it does NOT create or prove legal title.
contract AssetEvidenceRegistry {
    address public immutable owner;

    struct Evidence {
        bytes32 evidenceHash;
        bytes32 metadataHash;
        uint64 recordedAt;
        bool revoked;
    }

    mapping(bytes32 => Evidence) private evidenceByAssetId;

    event EvidenceRecorded(
        bytes32 indexed assetId,
        bytes32 evidenceHash,
        bytes32 metadataHash,
        address indexed recorder,
        uint64 recordedAt
    );
    event EvidenceRevoked(bytes32 indexed assetId, address indexed revoker, uint64 revokedAt);

    error NotOwner();
    error ZeroValue();
    error AlreadyRecorded();
    error NotRecorded();
    error AlreadyRevoked();

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    /// @dev Store hashes only. Keep names, addresses, deeds, invoices and personal data off-chain.
    function recordEvidence(
        bytes32 assetId,
        bytes32 evidenceHash,
        bytes32 metadataHash
    ) external onlyOwner {
        if (assetId == bytes32(0) || evidenceHash == bytes32(0) || metadataHash == bytes32(0)) {
            revert ZeroValue();
        }
        if (evidenceByAssetId[assetId].recordedAt != 0) revert AlreadyRecorded();

        uint64 timestamp = uint64(block.timestamp);
        evidenceByAssetId[assetId] = Evidence({
            evidenceHash: evidenceHash,
            metadataHash: metadataHash,
            recordedAt: timestamp,
            revoked: false
        });

        emit EvidenceRecorded(assetId, evidenceHash, metadataHash, msg.sender, timestamp);
    }

    /// @notice Marks an evidence record as revoked; it never erases blockchain history.
    function revokeEvidence(bytes32 assetId) external onlyOwner {
        Evidence storage item = evidenceByAssetId[assetId];
        if (item.recordedAt == 0) revert NotRecorded();
        if (item.revoked) revert AlreadyRevoked();

        item.revoked = true;
        emit EvidenceRevoked(assetId, msg.sender, uint64(block.timestamp));
    }

    function getEvidence(bytes32 assetId) external view returns (Evidence memory) {
        return evidenceByAssetId[assetId];
    }
}
