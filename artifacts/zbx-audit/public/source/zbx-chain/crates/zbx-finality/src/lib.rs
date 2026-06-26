//! # ⚠️  DEPRECATED — zbx-finality (GAP-08, Session 18)
//!
//! This crate implements a Casper-FFG-style single-slot finality gadget.
//! It is **orphaned and must NOT be activated in production**.
//!
//! ## Why it is deprecated
//!
//! `zbx-consensus` already implements a complete, wired, production-grade
//! **HotStuff-BFT** consensus engine (2,303 LoC, audited through Session 17).
//! Running two independent finality mechanisms simultaneously would:
//!
//! - Create ambiguity about which finalised head is canonical.
//! - Double the attack surface for finality-layer exploits.
//! - Cause confusion for validators, relayers, and light clients.
//!
//! ## Resolution
//!
//! Per GAP-08: this crate is scheduled for deletion before mainnet.
//! Any checkpoint / justification logic that proves genuinely useful
//! must be formally ported into `zbx-consensus` via a reviewed PR.
//!
//! **Do NOT add new consumers of this crate.** CI will enforce this
//! once the deletion PR lands.
//!
//! ---

#![deprecated(
    since  = "0.1.0-mainnet-prep",
    note   = "GAP-08: zbx-finality is orphaned and scheduled for deletion. \
              Use zbx-consensus (HotStuff BFT) for all finality needs."
)]
#![allow(deprecated)]

pub mod checkpoint;
pub mod tracker;
pub mod justification;

pub use checkpoint::Checkpoint;
pub use tracker::FinalityTracker;
pub use justification::Justification;