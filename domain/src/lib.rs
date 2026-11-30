//! Offline domain policies. All identity, curriculum and time inputs come from trusted adapters.
pub mod assessment;
pub mod progress;
pub mod career;
pub mod knowledge;
pub mod scoring;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Error { Invalid, Missing, Conflict, Expired, Closed, Cycle, Shortage }
