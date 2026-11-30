use practice_domain::{scoring, Error as DomainError};
use practice_lab::domain_adapter::build_exam;
mod content;

use axum::{
    body::Bytes,
    extract::{DefaultBodyLimit, Path, Query, State},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::{postgres::PgPoolOptions, PgPool};
use std::{collections::BTreeMap, env, time::Duration};
use tower_http::{services::ServeDir, timeout::TimeoutLayer};

type ApiError = (StatusCode, Json<Value>);
type Reply = Result<Json<Value>, ApiError>;

const CAREER_LEVELS_JSON: &str = include_str!("../domain/career-levels.json");


fn domain_error(error: DomainError) -> ApiError {
    let (status, code) = match error {
        DomainError::Missing => (StatusCode::NOT_FOUND, "content_missing"),
        DomainError::Conflict => (StatusCode::CONFLICT, "domain_conflict"),
        DomainError::Expired => (StatusCode::GONE, "exam_expired"),
        DomainError::Closed => (StatusCode::CONFLICT, "exam_closed"),
        DomainError::Shortage => (StatusCode::UNPROCESSABLE_ENTITY, "question_shortage"),
        DomainError::Invalid | DomainError::Cycle => (StatusCode::BAD_REQUEST, "invalid_domain_input"),
    };
    (status, Json(json!({"code":code})))
}

fn unavailable(_: sqlx::Error) -> ApiError {
    (StatusCode::SERVICE_UNAVAILABLE, Json(json!({"code":"database_unavailable"})))
}

async fn ready(State(db): State<PgPool>) -> Reply {
    let seeded = sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT FROM practice_content.pack WHERE id='intern-rev5'
         AND version='5.0.0' AND jsonb_array_length(body->'questions')=802)",
    )
    .fetch_one(&db)
    .await
    .map_err(unavailable)?;
    if !seeded {
        return Err((StatusCode::SERVICE_UNAVAILABLE, Json(json!({"code":"seed_missing"}))));
    }
    Ok(Json(json!({"ready":true})))
}

async fn career_levels() -> Reply {
    let levels: Value = serde_json::from_str(CAREER_LEVELS_JSON)
        .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({"code":"career_policy_invalid"}))))?;
    Ok(Json(levels))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ExamPreviewRequest {
    pack_id: String,
    version: String,
    question_ids: Vec<String>,
    order: Vec<String>,
    module_weights: BTreeMap<String, u8>,
    deadline: u64,
    objective_share: u8,
    rubric_size: usize,
}

/// Build a domain snapshot for preview only. It does not persist a session, grade a learner,
/// or return answer keys. Official exams must use authenticated server-side selection and storage.
async fn exam_preview(State(db): State<PgPool>, Json(request): Json<ExamPreviewRequest>) -> Reply {
    if request.question_ids.len()>100 || request.order.len()>100 || request.pack_id.len()>80 || request.version.len()>40 {
        return Err((StatusCode::PAYLOAD_TOO_LARGE, Json(json!({"code":"preview_limit_exceeded"}))));
    }
    let pack = sqlx::query_scalar::<_, Value>(
        "SELECT body FROM practice_content.pack WHERE id=$1 AND version=$2"
    ).bind(&request.pack_id).bind(&request.version)
      .fetch_optional(&db).await.map_err(unavailable)?
      .ok_or_else(|| (StatusCode::NOT_FOUND, Json(json!({"code":"pack_not_found"}))))?;
    let mut weights = BTreeMap::new();
    for (key, value) in &request.module_weights {
        let mut chars = key.chars();
        let module = chars.next().filter(|c| matches!(*c, 'A'..='D'))
            .filter(|_| chars.next().is_none())
            .ok_or_else(|| (StatusCode::BAD_REQUEST, Json(json!({"code":"invalid_module_weight"}))))?;
        if weights.insert(module, *value).is_some() {
            return Err((StatusCode::BAD_REQUEST, Json(json!({"code":"duplicate_module_weight"}))));
        }
    }
    let exam = build_exam(&pack, &request.question_ids, &request.order, weights,
        request.deadline, request.objective_share, request.rubric_size).map_err(domain_error)?;
    Ok(Json(json!({
        "previewOnly":true,
        "official":false,
        "packId":request.pack_id,
        "version":request.version,
        "revision":exam.revision,
        "questionCount":exam.items.len(),
        "order":exam.order,
        "moduleWeights":request.module_weights,
        "objectiveShare":exam.share,
        "deadline":exam.deadline
    })))
}

async fn catalog(State(db): State<PgPool>) -> Reply {
    let rows = sqlx::query_scalar::<_, Value>(
        "SELECT jsonb_build_object('packId',id,'version',version,'title',body->>'title',
         'count',jsonb_array_length(body->'questions')) FROM practice_content.pack ORDER BY id,version LIMIT 100"
    ).fetch_all(&db).await.map_err(unavailable)?;
    Ok(Json(json!(rows)))
}

#[derive(Deserialize)]
struct Page { offset: Option<u32>, limit: Option<u16> }

async fn items(State(db): State<PgPool>, Path((id,version)): Path<(String,String)>, Query(page): Query<Page>) -> Reply {
    let limit = page.limit.unwrap_or(20);
    if !(1..=50).contains(&limit) {
        return Err((StatusCode::BAD_REQUEST, Json(json!({"code":"invalid_limit"}))));
    }
    let data = sqlx::query_scalar::<_, Value>(
        "SELECT COALESCE((SELECT jsonb_agg(qs->i ORDER BY i) FROM generate_series($3::bigint,
         least(jsonb_array_length(qs)-1,$3::bigint+$4::bigint-1)) AS s(n)
         CROSS JOIN LATERAL (SELECT n::int AS i) pos),'[]'::jsonb)
         FROM (SELECT body->'questions' qs FROM practice_content.pack WHERE id=$1 AND version=$2) pack"
    ).bind(id).bind(version).bind(i64::from(page.offset.unwrap_or(0))).bind(i64::from(limit))
    .fetch_optional(&db).await.map_err(unavailable)?;
    data.map(Json).ok_or_else(|| (StatusCode::NOT_FOUND,Json(json!({"code":"pack_not_found"}))))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct PracticeAnswer {
    picked: Vec<String>,
}

async fn check_answer(
    State(db): State<PgPool>,
    Path((id, version, question)): Path<(String, String, String)>,
    Json(answer): Json<PracticeAnswer>,
) -> Reply {
    if answer.picked.len() > 16 || answer.picked.iter().any(|id| id.len() > 80) {
        return Err((StatusCode::BAD_REQUEST, Json(json!({"code":"invalid_choices"}))));
    }
    let key = sqlx::query_scalar::<_, Value>(
        "SELECT item->'correctOptionIds' FROM practice_content.pack,
         LATERAL jsonb_array_elements(body->'questions') item
         WHERE id=$1 AND version=$2 AND item->>'id'=$3",
    )
    .bind(id)
    .bind(version)
    .bind(question)
    .fetch_optional(&db)
    .await
    .map_err(unavailable)?
    .ok_or_else(|| (StatusCode::NOT_FOUND, Json(json!({"code":"question_not_found"}))))?;
    let correct: Vec<String> = serde_json::from_value(key).map_err(|_| {
        (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({"code":"invalid_record"})))
    })?;
    Ok(Json(json!({"correct": scoring::exact_set(&answer.picked, &correct)})))
}

// Explicit opt-in validation: does not store the pack or return its contents.
async fn validate_import(body: Bytes) -> Reply {
    let result = tokio::task::spawn_blocking(move || content::validate_pack(&body))
        .await.map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({"code":"validation_failed"}))))?;
    result.map(|summary| Json(json!(summary))).map_err(|error| {
        let status = match error.code {
            "pack_too_large" => StatusCode::PAYLOAD_TOO_LARGE,
            "unsupported_schema" => StatusCode::INTERNAL_SERVER_ERROR,
            _ => StatusCode::BAD_REQUEST,
        };
        (status, Json(json!(error)))
    })
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let db = PgPoolOptions::new().max_connections(8).acquire_timeout(Duration::from_secs(3))
        .connect(&env::var("DATABASE_URL")?).await?;
    let app = Router::new().route("/healthz", get(|| async { StatusCode::NO_CONTENT }))
        .route("/readyz",get(ready)).route("/api/v1/career/levels",get(career_levels)).route("/api/v1/exams/preview",post(exam_preview).layer(DefaultBodyLimit::max(128*1024))).route("/api/v1/catalog",get(catalog))
        .route("/api/v1/packs/{id}/versions/{version}",get(items))
        .route("/api/v1/packs/{id}/versions/{version}/questions/{question}/check",post(check_answer).layer(DefaultBodyLimit::max(8192)))
        .route("/api/v1/imports/validate",post(validate_import).layer(DefaultBodyLimit::max(content::MAX_BYTES)))
        .fallback_service(ServeDir::new("site")).with_state(db)
        .layer(TimeoutLayer::with_status_code(StatusCode::REQUEST_TIMEOUT,Duration::from_secs(8)));
    let addr = env::var("BIND_ADDR").unwrap_or_else(|_| "127.0.0.1:3100".into());
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).with_graceful_shutdown(async { let _ = tokio::signal::ctrl_c().await; }).await?;
    Ok(())
}
