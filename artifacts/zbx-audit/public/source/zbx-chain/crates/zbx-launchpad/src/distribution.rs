//! Token distribution after a successful IDO pool.
//!
//! ## Security fix M-08 (Tier gaming)
//!
//! Previously, `record_contribution` recorded only the amount; the stake tier
//! was read at *claim* time from a live on-chain balance.  An attacker could:
//! 1. Stake enough ZBX to reach a premium tier.
//! 2. Contribute at the premium allocation cap.
//! 3. Immediately un-stake (UNBONDING_PERIOD ≥ 14 days, but the claim window
//!    often starts earlier), reducing their tier back to basic.
//! 4. Claim the premium-tier tokens with a basic-tier stake.
//!
//! **Fix**: `record_contribution` now accepts a `stake_snapshot` — the
//! contributor's staked balance at contribution time — and stores it inside
//! `Contribution`.  `claim` validates that the caller's current stake is at
//! least the snapshot value; if not, the claim is rejected.  The snapshot is
//! never updatable after recording.

use std::collections::HashMap;
use serde::{Deserialize, Serialize};
use crate::vesting::VestingSchedule;

/// A single contribution to an IDO pool.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Contribution {
    pub contributor: [u8; 20],
    pub amount:      u128,
    /// Staked ZBX balance at the moment of contribution.
    ///
    /// Locked in at record time (M-08 fix).  The claim path enforces that the
    /// caller's *current* stake is still >= this snapshot, preventing tier-drop
    /// gaming during the unbonding window.
    pub stake_snapshot: u128,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Distribution {
    pub pool_id:       u64,
    pub token_address: [u8; 20],
    pub contributions: Vec<Contribution>,
    pub schedules:     HashMap<[u8; 20], VestingSchedule>,
}

impl Distribution {
    pub fn new(pool_id: u64, token_address: [u8; 20]) -> Self {
        Self { pool_id, token_address, contributions: Vec::new(), schedules: HashMap::new() }
    }

    /// Record a contribution, capturing the contributor's current staked
    /// balance as an immutable snapshot (M-08 fix).
    ///
    /// `stake_snapshot` must be the caller's staked ZBX balance queried from
    /// the staking module *in the same transaction* — not a cached value.
    pub fn record_contribution(
        &mut self,
        contributor: [u8; 20],
        amount: u128,
        stake_snapshot: u128,
    ) {
        self.contributions.push(Contribution { contributor, amount, stake_snapshot });
    }

    pub fn total_raised(&self) -> u128 {
        self.contributions.iter().map(|c| c.amount).sum()
    }

    /// Create vesting schedules for all contributors based on their pro-rata share.
    pub fn create_schedules(
        &mut self,
        total_tokens: u128,
        cliff_time: u64,
        start_time: u64,
        duration: u64,
    ) {
        let total = self.total_raised();
        if total == 0 { return; }
        for c in &self.contributions {
            let tokens = total_tokens * c.amount / total;
            let sched = VestingSchedule::new(c.contributor, tokens, cliff_time, start_time, duration);
            self.schedules.entry(c.contributor).or_insert(sched);
        }
    }

    pub fn claimable_for(&self, addr: &[u8; 20], now: u64) -> u128 {
        self.schedules.get(addr).map(|s| s.claimable(now)).unwrap_or(0)
    }

    /// Claim vested tokens with tier enforcement (M-08 fix).
    ///
    /// `current_stake` is the caller's live staked ZBX balance.  The call
    /// fails if `current_stake < stake_snapshot`, meaning the caller reduced
    /// their stake below the tier they held at contribution time.  This closes
    /// the tier-gaming window that existed when stake was only checked at
    /// contribution time.
    pub fn claim(
        &mut self,
        addr: &[u8; 20],
        now: u64,
        current_stake: u128,
    ) -> anyhow::Result<u128> {
        // M-08: enforce that tier has not been dropped since contribution.
        if let Some(c) = self.contributions.iter().find(|c| &c.contributor == addr) {
            if current_stake < c.stake_snapshot {
                anyhow::bail!(
                    "M-08: stake dropped from {} to {} since contribution — \
                     must maintain contribute-time tier to claim",
                    c.stake_snapshot,
                    current_stake
                );
            }
        }
        match self.schedules.get_mut(addr) {
            Some(s) => s.claim(now),
            None    => anyhow::bail!("No schedule for this address"),
        }
    }
}
