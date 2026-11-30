//! Application adapters that translate versioned content into pure Rust domain snapshots.
pub mod domain_adapter;

pub mod assessment_service;
pub mod assessment_store;
pub mod assessment_auth;
pub mod assessment_http;

pub mod career_progress;
