//! Internal router factory. Not mounted by main.rs in the shipped pilot.
use crate::{
    assessment_auth::AccessVerifier,
    assessment_service::{AssessmentForm, Caller, Paper, ResultView, ResumeView},
    assessment_store::{PgAssessmentStore, StoreError},
};
use axum::{
    extract::{DefaultBodyLimit, Path, State},
    http::{header, HeaderMap, HeaderValue, StatusCode},
    middleware,
    response::Response,
    routing::{get, post, put},
    Json, Router,
};
use practice_domain::{assessment::Draft, Error};
use serde::Deserialize;
use serde_json::{json, Value};
use std::{collections::BTreeMap, sync::Arc};

type Reply<T> = Result<Json<T>, (StatusCode, Json<Value>)>;

#[derive(Clone)]
struct Pilot {
    store: Arc<PgAssessmentStore>,
    form: Arc<AssessmentForm>,
    auth: Arc<AccessVerifier>,
}

pub fn router(store: PgAssessmentStore, form: AssessmentForm, auth: AccessVerifier) -> Router {
    Router::new()
        .route("/api/v1/exams/start", post(start))
        .route("/api/v1/exams/{id}", get(resume))
        .route("/api/v1/exams/{id}/answers", put(save))
        .route("/api/v1/exams/{id}/submit", post(submit))
        .route("/api/v1/exams/{id}/result", get(result))
        .route("/api/v1/exams/{id}/review", put(review))
        .layer(DefaultBodyLimit::max(128 * 1024))
        .layer(middleware::map_response(no_cache))
        .with_state(Pilot { store: Arc::new(store), form: Arc::new(form), auth: Arc::new(auth) })
}

async fn no_cache(mut response: Response) -> Response {
    response.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("private, no-store"));
    response
}

fn error(status: StatusCode, code: &'static str) -> (StatusCode, Json<Value>) {
    (status, Json(json!({"code":code})))
}
fn store_error(err: StoreError) -> (StatusCode, Json<Value>) {
    match err {
        StoreError::Domain(Error::Missing) => error(StatusCode::NOT_FOUND, "exam_not_found"),
        StoreError::Domain(Error::Conflict) => error(StatusCode::CONFLICT, "version_conflict"),
        StoreError::Domain(Error::Expired) => error(StatusCode::GONE, "exam_expired"),
        StoreError::Domain(Error::Closed) => error(StatusCode::CONFLICT, "exam_closed"),
        StoreError::Domain(_) => error(StatusCode::BAD_REQUEST, "invalid_exam_input"),
        StoreError::Database(_) | StoreError::Corrupt => error(StatusCode::SERVICE_UNAVAILABLE, "exam_unavailable"),
    }
}

fn caller(auth: &AccessVerifier, headers: &HeaderMap, review: bool)
    -> Result<Caller, (StatusCode, Json<Value>)> {
    let reject = || error(StatusCode::UNAUTHORIZED, "invalid_credentials");
    let auth_headers = headers.get_all(header::AUTHORIZATION);
    let mut headers = auth_headers.iter();
    let bearer = headers.next().and_then(|v| v.to_str().ok()).ok_or_else(reject)?;
    if headers.next().is_some() { return Err(reject()); }
    let actor = if review { auth.review_actor(bearer) } else { auth.learner(bearer) };
    actor.map_err(|_| reject())
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct StartInput { request_id: String }
#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct SaveInput { expected_version: u64, answers: BTreeMap<String, Vec<String>>, essay: String }
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ReviewInput { rubric: Vec<u8> }

async fn start(State(app): State<Pilot>, headers: HeaderMap, Json(input): Json<StartInput>) -> Reply<Paper> {
    let actor = caller(&app.auth, &headers, false)?;
    app.store.start_generated(&actor, &input.request_id, &app.form).await.map(Json).map_err(store_error)
}
async fn resume(State(app): State<Pilot>, headers: HeaderMap, Path(id): Path<String>) -> Reply<ResumeView> {
    let actor = caller(&app.auth, &headers, false)?;
    app.store.resume(&actor, &id).await.map(Json).map_err(store_error)
}
async fn save(State(app): State<Pilot>, headers: HeaderMap, Path(id): Path<String>,
    Json(input): Json<SaveInput>) -> Reply<Value> {
    let actor = caller(&app.auth, &headers, false)?;
    let draft = Draft { answers: input.answers, essay: input.essay };
    let version = app.store.save(&actor, &id, input.expected_version, draft).await.map_err(store_error)?;
    Ok(Json(json!({"version":version})))
}
async fn submit(State(app): State<Pilot>, headers: HeaderMap, Path(id): Path<String>) -> Reply<ResultView> {
    let actor = caller(&app.auth, &headers, false)?;
    app.store.submit(&actor, &id).await.map(Json).map_err(store_error)
}
async fn result(State(app): State<Pilot>, headers: HeaderMap, Path(id): Path<String>) -> Reply<Option<ResultView>> {
    let actor = caller(&app.auth, &headers, false)?;
    app.store.result(&actor, &id).await.map(Json).map_err(store_error)
}
async fn review(State(app): State<Pilot>, headers: HeaderMap, Path(id): Path<String>,
    Json(input): Json<ReviewInput>) -> Reply<ResultView> {
    let actor = caller(&app.auth, &headers, true)?;
    app.store.review(&actor, &id, &input.rubric).await.map(Json).map_err(store_error)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn body_cannot_claim_identity_grades_or_question_order() {
        assert!(serde_json::from_value::<StartInput>(json!({"requestId":"once"})).is_ok());
        for invalid in [
            json!({"requestId":"once","userId":"someone-else"}),
            json!({"requestId":"once","deadline":999}),
            json!({"requestId":"once","questionIds":["A001"]}),
        ] {
            assert!(serde_json::from_value::<StartInput>(invalid).is_err());
        }
        assert!(serde_json::from_value::<SaveInput>(json!({
            "expectedVersion":0,"answers":{},"essay":"","score":100,
        })).is_err());
        assert!(serde_json::from_value::<ReviewInput>(json!({
            "rubric":[2,2],"reviewerId":"other",
        })).is_err());
    }

    #[tokio::test]
    async fn unauthenticated_request_fails_before_storage_and_is_not_cached() {
        use axum::{body::Body, http::Request};
        use crate::assessment_service::ExamPolicy;
        use sqlx::postgres::PgPoolOptions;
        use tower::ServiceExt;

        // No connection is attempted: the request must fail before reaching storage.
        let pool = PgPoolOptions::new().connect_lazy(
            "postgres://unused:unused@127.0.0.1:1/unused",
        ).unwrap();
        let form = AssessmentForm::new(&json!({
            "schemaVersion":1,"packId":"demo","version":"5.0.0","title":"Demo",
            "questions":[{"id":"A1","module":"A","type":"Chọn một","prompt":"Choose two.",
                "correctOptionIds":["2"],"options":[{"optionId":"1","text":"1"},
                {"optionId":"2","text":"2"},{"optionId":"3","text":"3"},{"optionId":"4","text":"4"}]}]
        }), ExamPolicy {
            order:vec!["A1".into()], weights:BTreeMap::from([('A',100)]),
            duration_seconds:120, essay_prompt:"Explain.".into(), rubric_size:2,
        }).unwrap();
        let auth = AccessVerifier::new(
            "https://project-for-tests.invalid/auth/v1",
            &[("current", include_bytes!("../tests/fixtures/auth-test-public.pem"))],
        ).unwrap();
        let app = router(PgAssessmentStore::new(pool), form, auth);
        let request = Request::builder().uri("/api/v1/exams/test/result").body(Body::empty()).unwrap();
        let response = app.oneshot(request).await.unwrap();
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(response.headers()[header::CACHE_CONTROL].to_str().unwrap(), "private, no-store");
    }

    #[test]
    fn operational_database_errors_do_not_leak_detail() {
        let (status, Json(body)) = store_error(StoreError::Corrupt);
        assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);
        assert_eq!(body, json!({"code":"exam_unavailable"}));
    }
}
