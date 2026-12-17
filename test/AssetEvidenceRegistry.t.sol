// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AssetEvidenceRegistry} from "../contracts/AssetEvidenceRegistry.sol";

interface Vm {
    function prank(address) external;
    function expectRevert(bytes4) external;
    function warp(uint256) external;
}

contract AssetEvidenceRegistryTest {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    AssetEvidenceRegistry private registry;
    address private constant stranger = address(0xBEEF);
    bytes32 private constant ASSET = keccak256("asset-001");
    bytes32 private constant EVIDENCE = keccak256("evidence-file");
    bytes32 private constant METADATA = keccak256("metadata-json");

    function setUp() public {
        registry = new AssetEvidenceRegistry();
    }

    function testOwnerIsDeployer() public view {
        require(registry.owner() == address(this), "wrong owner");
    }

    function testOwnerCanRecordAndReadEvidence() public {
        vm.warp(1_800_000_000);
        registry.recordEvidence(ASSET, EVIDENCE, METADATA);
        AssetEvidenceRegistry.Evidence memory evidence = registry.getEvidence(ASSET);
        require(evidence.evidenceHash == EVIDENCE && evidence.metadataHash == METADATA, "hash mismatch");
        require(evidence.recordedAt == 1_800_000_000 && !evidence.revoked, "timestamp/status mismatch");
    }

    function testNonOwnerCannotRecord() public {
        vm.prank(stranger);
        vm.expectRevert(AssetEvidenceRegistry.NotOwner.selector);
        registry.recordEvidence(ASSET, EVIDENCE, METADATA);
    }

    function testNonOwnerCannotRevoke() public {
        registry.recordEvidence(ASSET, EVIDENCE, METADATA);
        vm.prank(stranger);
        vm.expectRevert(AssetEvidenceRegistry.NotOwner.selector);
        registry.revokeEvidence(ASSET);
    }

    function testRejectsZeroValues() public {
        vm.expectRevert(AssetEvidenceRegistry.ZeroValue.selector);
        registry.recordEvidence(bytes32(0), EVIDENCE, METADATA);
    }

    function testRejectsDuplicateAssetId() public {
        registry.recordEvidence(ASSET, EVIDENCE, METADATA);
        vm.expectRevert(AssetEvidenceRegistry.AlreadyRecorded.selector);
        registry.recordEvidence(ASSET, keccak256("new-evidence"), METADATA);
    }

    function testRevocationIsVisibleAndCannotRepeat() public {
        registry.recordEvidence(ASSET, EVIDENCE, METADATA);
        registry.revokeEvidence(ASSET);
        AssetEvidenceRegistry.Evidence memory evidence = registry.getEvidence(ASSET);
        require(evidence.revoked, "not revoked");
        vm.expectRevert(AssetEvidenceRegistry.AlreadyRevoked.selector);
        registry.revokeEvidence(ASSET);
    }
}
