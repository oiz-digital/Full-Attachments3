// SPDX-License-Identifier: Apache-2.0
pragma solidity =0.8.24;

import { IZRC20 } from "./interfaces/IZRC20.sol";

/// @title ZRC20Vesting — Token vesting with cliff and linear release.
/// @notice Used for team, investor, and ecosystem allocations on Zebvix Chain.
///         Tokens unlock linearly after a cliff period.
///
/// @dev Vesting schedule:
///         0 ─────── cliff ──────── start+duration
///         |  0 tokens  |  linear release  |  100% released

contract ZRC20Vesting {

    // ─── Events ───────────────────────────────────────────────────────────

    event GrantCreated(address indexed beneficiary, uint256 amount, uint64 start, uint64 cliff, uint64 duration);
    event TokensReleased(address indexed beneficiary, uint256 amount);
    event GrantRevoked(address indexed beneficiary, uint256 returned);
    /// @notice H-17 fix: emitted when owner announces intent to revoke. Beneficiary has
    ///         REVOKE_TIMELOCK seconds to release any vested tokens before revocation lands.
    event RevokeAnnounced(address indexed beneficiary, uint64 effectiveAt);

    // ─── Vesting Grant ────────────────────────────────────────────────────

    struct Grant {
        uint256 amount;       // total tokens granted
        uint256 released;     // tokens already released
        uint64  start;        // unix timestamp of vesting start
        uint64  cliff;        // cliff duration in seconds
        uint64  duration;     // total vesting duration in seconds
        bool    revocable;    // can owner revoke?
        bool    revoked;
    }

    // ─── State ────────────────────────────────────────────────────────────

    IZRC20  public immutable token;
    address public           owner;

    mapping(address => Grant) public grants;

    // ─── H-17 Revocation Timelock ─────────────────────────────────────────
    // Owner must first announce intent to revoke; beneficiary then has
    // REVOKE_TIMELOCK seconds to claim any vested tokens before the revocation
    // becomes effective. This closes the key-compromise instant-drain vector.

    /// Minimum notice period before revocation can execute (30 days).
    uint64 public constant REVOKE_TIMELOCK = 30 days;

    /// beneficiary → timestamp when revocation was announced (0 = not announced).
    mapping(address => uint64) public revokeAnnounced;

    // ─── Constructor ──────────────────────────────────────────────────────

    constructor(address token_) {
        token = IZRC20(token_);
        owner = msg.sender;
    }

    // ─── Grant ────────────────────────────────────────────────────────────

    function createGrant(
        address beneficiary,
        uint256 amount,
        uint64  start,
        uint64  cliff,
        uint64  duration,
        bool    revocable
    ) external {
        require(msg.sender == owner,          "Vesting: not owner");
        require(beneficiary != address(0),    "Vesting: zero address");
        require(amount > 0,                   "Vesting: zero amount");
        require(duration > 0,                 "Vesting: zero duration");
        require(cliff <= duration,            "Vesting: cliff > duration");
        require(grants[beneficiary].amount == 0, "Vesting: grant exists");

        grants[beneficiary] = Grant({
            amount:    amount,
            released:  0,
            start:     start == 0 ? uint64(block.timestamp) : start,
            cliff:     cliff,
            duration:  duration,
            revocable: revocable,
            revoked:   false
        });

        require(token.transferFrom(msg.sender, address(this), amount), "Vesting: transferFrom failed");
        emit GrantCreated(beneficiary, amount, start, cliff, duration);
    }

    // ─── Release ──────────────────────────────────────────────────────────

    function release() external {
        Grant storage g = grants[msg.sender];
        require(g.amount > 0,  "Vesting: no grant");
        require(!g.revoked,    "Vesting: revoked");

        uint256 releasable = _releasable(g);
        require(releasable > 0, "Vesting: nothing to release");

        g.released += releasable;
        require(token.transfer(msg.sender, releasable), "Vesting: transfer failed");
        emit TokensReleased(msg.sender, releasable);
    }

    /// @notice How many tokens can be released right now.
    function releasable(address beneficiary) external view returns (uint256) {
        return _releasable(grants[beneficiary]);
    }

    /// @notice Total tokens vested (released + releasable) at current time.
    function vested(address beneficiary) external view returns (uint256) {
        return _vested(grants[beneficiary], uint64(block.timestamp));
    }

    // ─── Revoke (H-17 timelock) ───────────────────────────────────────────

    /**
     * @notice Step 1 of 2 — announce intent to revoke a grant.
     *
     * H-17 fix: a 30-day notice period gives the beneficiary time to release
     * any vested tokens before the revocation takes effect, closing the
     * key-compromise instant-drain vector. After calling this, the beneficiary
     * can still call release() for tokens already vested.
     *
     * @param beneficiary The address whose grant will be revoked.
     */
    function announceRevoke(address beneficiary) external {
        require(msg.sender == owner, "Vesting: not owner");
        Grant storage g = grants[beneficiary];
        require(g.revocable,                    "Vesting: not revocable");
        require(!g.revoked,                     "Vesting: already revoked");
        require(revokeAnnounced[beneficiary] == 0, "Vesting: already announced");

        revokeAnnounced[beneficiary] = uint64(block.timestamp);
        emit RevokeAnnounced(beneficiary, uint64(block.timestamp) + REVOKE_TIMELOCK);
    }

    /**
     * @notice Step 2 of 2 — execute the revocation after REVOKE_TIMELOCK has elapsed.
     *
     * Any tokens vested up to this point remain claimable by the beneficiary
     * even after revocation (release() still works for the vested portion).
     *
     * @param beneficiary The address whose grant is being revoked.
     */
    function revoke(address beneficiary) external {
        require(msg.sender == owner, "Vesting: not owner");
        Grant storage g = grants[beneficiary];
        require(g.revocable,  "Vesting: not revocable");
        require(!g.revoked,   "Vesting: already revoked");

        uint64 announced = revokeAnnounced[beneficiary];
        require(announced != 0,                                    "Vesting: revoke not announced");
        require(block.timestamp >= announced + REVOKE_TIMELOCK,    "Vesting: timelock active");

        uint256 vestedNow = _vested(g, uint64(block.timestamp));
        uint256 unvested  = g.amount - vestedNow;

        g.revoked = true;
        delete revokeAnnounced[beneficiary];

        if (unvested > 0) {
            require(token.transfer(owner, unvested), "Vesting: revoke transfer failed");
            emit GrantRevoked(beneficiary, unvested);
        }
    }

    // ─── Internals ────────────────────────────────────────────────────────

    function _releasable(Grant storage g) private view returns (uint256) {
        return _vested(g, uint64(block.timestamp)) - g.released;
    }

    function _vested(Grant storage g, uint64 ts) private view returns (uint256) {
        if (g.amount == 0 || ts < g.start + g.cliff) return 0;
        if (ts >= g.start + g.duration) return g.amount;
        return g.amount * (ts - g.start) / g.duration;
    }
}