//! Verify Supabase ES256 access tokens using locally trusted public keys.
//! Loading and rotation of those keys belongs to deployment, not request data.
use crate::assessment_service::Caller;
use jsonwebtoken::{decode, decode_header, Algorithm, DecodingKey, Validation};
use serde::Deserialize;
use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AuthError { InvalidConfig, InvalidToken }

#[derive(Deserialize)]
struct Claims {
    sub: String,
    role: String,
    // Anonymous Supabase Auth users can also have role=authenticated.
    is_anonymous: bool,
}

pub struct AccessVerifier {
    keys: BTreeMap<String, DecodingKey>,
    validation: Validation,
}

impl AccessVerifier {
    pub fn new(issuer: &str, trusted_keys: &[(&str, &[u8])]) -> Result<Self, AuthError> {
        if !issuer.starts_with("https://") || !issuer.ends_with("/auth/v1") ||
            issuer.chars().any(char::is_whitespace) || issuer.contains('?') || issuer.contains('#') ||
            trusted_keys.is_empty() || trusted_keys.len() > 8 {
            return Err(AuthError::InvalidConfig);
        }
        let mut keys = BTreeMap::new();
        for &(kid, pem) in trusted_keys {
            if kid.is_empty() || kid.len() > 128 || kid.chars().any(char::is_whitespace) {
                return Err(AuthError::InvalidConfig);
            }
            let key = DecodingKey::from_ec_pem(pem).map_err(|_| AuthError::InvalidConfig)?;
            if keys.insert(kid.to_owned(), key).is_some() { return Err(AuthError::InvalidConfig); }
        }
        let mut validation = Validation::new(Algorithm::ES256);
        validation.set_issuer(&[issuer]);
        validation.set_audience(&["authenticated"]);
        validation.set_required_spec_claims(&["iss", "aud", "sub", "exp"]);
        validation.validate_nbf = true;
        validation.leeway = 0;
        Ok(Self { keys, validation })
    }

    fn subject(&self, authorization: &str) -> Result<String, AuthError> {
        let (scheme, token) = authorization.split_once(' ').ok_or(AuthError::InvalidToken)?;
        if !scheme.eq_ignore_ascii_case("Bearer") || token.is_empty() || token.len() > 8192 ||
            token.bytes().any(|b| b.is_ascii_whitespace()) {
            return Err(AuthError::InvalidToken);
        }
        let header = decode_header(token).map_err(|_| AuthError::InvalidToken)?;
        if header.alg != Algorithm::ES256 { return Err(AuthError::InvalidToken); }
        let kid = header.kid.ok_or(AuthError::InvalidToken)?;
        let key = self.keys.get(&kid).ok_or(AuthError::InvalidToken)?;
        let claims = decode::<Claims>(token, key, &self.validation)
            .map_err(|_| AuthError::InvalidToken)?.claims;
        if claims.role != "authenticated" || claims.is_anonymous || !canonical_uuid(&claims.sub) {
            return Err(AuthError::InvalidToken);
        }
        Ok(claims.sub)
    }

    pub(crate) fn learner(&self, authorization: &str) -> Result<Caller, AuthError> {
        Caller::learner(&self.subject(authorization)?).map_err(|_| AuthError::InvalidToken)
    }

    pub(crate) fn review_actor(&self, authorization: &str) -> Result<Caller, AuthError> {
        // Authentication only; PgAssessmentStore requires a DB-held reviewer assignment.
        Caller::reviewer(&self.subject(authorization)?).map_err(|_| AuthError::InvalidToken)
    }
}

fn canonical_uuid(value: &str) -> bool {
    value.len() == 36 && value.bytes().enumerate().all(|(i,b)| {
        if matches!(i, 8 | 13 | 18 | 23) { b == b'-' }
        else { b.is_ascii_digit() || matches!(b, b'a'..=b'f') }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_pinned_supabase_user_bearers_are_accepted() {
        let verifier = AccessVerifier::new(
            "https://project-for-tests.invalid/auth/v1",
            &[("current", include_bytes!("../tests/fixtures/auth-test-public.pem"))],
        ).unwrap();
        // These are signed synthetic tokens for an invalid issuer domain, not credentials.
        let cases: BTreeMap<String, String> =
            serde_json::from_str(include_str!("../tests/fixtures/auth-es256-cases.json")).unwrap();
        assert_eq!(cases.len(), 11);
        for (name, token) in cases {
            assert_eq!(verifier.learner(&format!("Bearer {token}")).is_ok(), name == "valid", "{name}");
        }
        assert!(verifier.learner("Bearer junk").is_err());
    }
}
