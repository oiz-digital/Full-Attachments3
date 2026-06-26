//! Merkle proof verification for trustless bridge state verification.

use crate::error::BridgeError;
use zbx_types::H256;
use zbx_crypto::keccak::keccak256;

/// Proof that a bridge deposit event exists in a block's receipt trie.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct BridgeProof {
    /// Receipt hash being proved.
    pub receipt_hash: H256,
    /// Block that contains the receipt.
    pub block_hash: H256,
    /// Block number for fast lookup.
    pub block_number: u64,
    /// Merkle sibling hashes from receipt to receipts_root.
    pub siblings: Vec<H256>,
    /// Index of the receipt in the block.
    pub receipt_index: u32,
}

impl BridgeProof {
    /// Verify this proof against the block's receipts root.
    pub fn verify(&self, receipts_root: &H256) -> Result<(), BridgeError> {
        let mut current = self.receipt_hash;
        let mut index = self.receipt_index as usize;
        for sibling in &self.siblings {
            current = if index % 2 == 0 {
                combine(&current, sibling)
            } else {
                combine(sibling, &current)
            };
            index /= 2;
        }
        if &current == receipts_root {
            Ok(())
        } else {
            Err(BridgeError::ProofInvalid(
                format!("computed root {} != expected {}",
                    hex::encode(current), hex::encode(receipts_root))
            ))
        }
    }
}

fn combine(left: &H256, right: &H256) -> H256 {
    let mut buf = [0u8; 64];
    buf[..32].copy_from_slice(left.as_bytes());
    buf[32..].copy_from_slice(right.as_bytes());
    keccak256(&buf)
}

// ─── Ethereum MPT Proof (RUST-PROOF1 fix, Session 18) ────────────────────────
//
// The original `BridgeProof` used a binary Merkle tree (hash-concat + keccak256)
// which is INCOMPATIBLE with how Ethereum (and all EVM-equivalent chains) build
// their `receipts_root`: they use a Modified Merkle Patricia Trie (MPT) with
// RLP-encoded branch, extension, and leaf nodes.
//
// `EthReceiptProof` verifies proofs in the Ethereum MPT format so the bridge
// can trustlessly verify that a receipt exists in a source-chain block.

/// Ethereum-compatible Merkle Patricia Trie receipt proof.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct EthReceiptProof {
    /// The `receipts_root` from the source-chain block header.
    pub receipts_root: H256,
    /// Ordered list of RLP-encoded MPT nodes from root to leaf.
    pub proof: Vec<Vec<u8>>,
    /// RLP-encoded key (receipt index).
    pub key: Vec<u8>,
    /// Expected RLP-encoded receipt value at that key.
    pub value: Vec<u8>,
}

impl EthReceiptProof {
    /// Verify the MPT proof against `self.receipts_root`.
    pub fn verify(&self) -> Result<(), BridgeError> {
        verify_eth_mpt(&self.receipts_root, &self.proof, &self.key, &self.value)
    }
}

/// Verify an Ethereum Modified Merkle Patricia Trie inclusion proof.
///
/// * `root`  — expected trie root (keccak256 of the root node RLP).
/// * `proof` — ordered RLP-encoded nodes from root to target leaf.
/// * `key`   — nibble path (RLP-encoded receipt index).
/// * `value` — expected RLP-encoded receipt at that path.
pub fn verify_eth_mpt(
    root: &H256,
    proof: &[Vec<u8>],
    key: &[u8],
    value: &[u8],
) -> Result<(), BridgeError> {
    // Expand each byte into two nibbles for path comparison.
    let nibbles: Vec<u8> = key.iter().flat_map(|b| [b >> 4, b & 0x0f]).collect();
    let mut nibble_pos = 0usize;
    let mut expected_hash = *root;

    for (node_idx, encoded) in proof.iter().enumerate() {
        let node_hash = keccak256(encoded);
        if node_hash != expected_hash {
            return Err(BridgeError::ProofInvalid(format!(
                "node {} hash mismatch: computed {} expected {}",
                node_idx,
                hex::encode(node_hash),
                hex::encode(expected_hash),
            )));
        }

        let items = rlp_decode_list(encoded)
            .map_err(BridgeError::ProofInvalid)?;

        match items.len() {
            17 => {
                // Branch node: items[0..15] are child refs, items[16] is inline value.
                if nibble_pos >= nibbles.len() {
                    let got = &items[16];
                    return if got == value {
                        Ok(())
                    } else {
                        Err(BridgeError::ProofInvalid("branch inline value mismatch".into()))
                    };
                }
                let nibble = nibbles[nibble_pos] as usize;
                nibble_pos += 1;
                let child = &items[nibble];
                if child.is_empty() {
                    return Err(BridgeError::ProofInvalid("branch child is empty".into()));
                }
                expected_hash = if child.len() == 32 {
                    H256::from_slice(child)
                } else {
                    keccak256(child)
                };
            }
            2 => {
                // Leaf or extension node.
                let (path_nibbles, is_leaf) = decode_compact_path(&items[0]);
                for &pn in &path_nibbles {
                    if nibble_pos >= nibbles.len() || nibbles[nibble_pos] != pn {
                        return Err(BridgeError::ProofInvalid("path nibble mismatch".into()));
                    }
                    nibble_pos += 1;
                }
                if is_leaf {
                    return if &items[1] == value && nibble_pos == nibbles.len() {
                        Ok(())
                    } else {
                        Err(BridgeError::ProofInvalid("leaf value mismatch".into()))
                    };
                }
                // Extension: follow child hash.
                let next = &items[1];
                expected_hash = if next.len() == 32 {
                    H256::from_slice(next)
                } else {
                    keccak256(next)
                };
            }
            n => {
                return Err(BridgeError::ProofInvalid(format!(
                    "unexpected RLP list length {n} at proof node {node_idx}"
                )));
            }
        }
    }
    Err(BridgeError::ProofInvalid("proof exhausted without reaching leaf".into()))
}

/// Decode Ethereum compact-encoded path bytes into nibbles.
/// Returns `(nibbles, is_leaf)`.
fn decode_compact_path(data: &[u8]) -> (Vec<u8>, bool) {
    if data.is_empty() { return (vec![], false); }
    let flag = data[0] >> 4;
    let is_leaf = flag >= 2;
    let odd = (flag & 1) != 0;
    let mut nib = Vec::new();
    if odd { nib.push(data[0] & 0x0f); }
    for &b in &data[1..] { nib.push(b >> 4); nib.push(b & 0x0f); }
    (nib, is_leaf)
}

/// Minimal RLP list decoder for Ethereum MPT nodes.
fn rlp_decode_list(data: &[u8]) -> Result<Vec<Vec<u8>>, String> {
    let payload = rlp_list_payload(data)?;
    let mut items = Vec::new();
    let mut pos = 0;
    while pos < payload.len() {
        let (item, n) = rlp_item(&payload[pos..])?;
        items.push(item);
        pos += n;
    }
    Ok(items)
}

fn rlp_list_payload(data: &[u8]) -> Result<Vec<u8>, String> {
    if data.is_empty() { return Err("RLP: empty".into()); }
    let b = data[0];
    if b >= 0xf8 {
        let ll = (b - 0xf7) as usize;
        let len = be_to_usize(&data[1..1 + ll]);
        Ok(data[1 + ll..1 + ll + len].to_vec())
    } else if b >= 0xc0 {
        let len = (b - 0xc0) as usize;
        Ok(data[1..1 + len].to_vec())
    } else {
        Err(format!("RLP: expected list, got 0x{b:02x}"))
    }
}

fn rlp_item(data: &[u8]) -> Result<(Vec<u8>, usize), String> {
    if data.is_empty() { return Err("RLP: empty item".into()); }
    let b = data[0];
    if b <= 0x7f { return Ok((vec![b], 1)); }
    if b <= 0xb7 {
        let len = (b - 0x80) as usize;
        return Ok((data[1..1 + len].to_vec(), 1 + len));
    }
    if b <= 0xbf {
        let ll = (b - 0xb7) as usize;
        let len = be_to_usize(&data[1..1 + ll]);
        return Ok((data[1 + ll..1 + ll + len].to_vec(), 1 + ll + len));
    }
    // Sub-list: return raw bytes (inline child node).
    let end = rlp_list_payload(data).map(|p| {
        if b >= 0xf8 { 1 + (b - 0xf7) as usize + p.len() } else { 1 + p.len() }
    })?;
    Ok((data[..end].to_vec(), end))
}

#[inline]
fn be_to_usize(data: &[u8]) -> usize {
    data.iter().fold(0usize, |a, &b| (a << 8) | b as usize)
}