//! Calculates eligibility, not awards. Inputs come from an internal, approved
//! evidence producer. No HTTP, serde, local backups, or pilot exam conversion.
use crate::assessment_service::{Caller, Role};
use practice_domain::{
    career::{eligibility, Curriculum, Eligibility, Policy},
    progress::{Attempt, Progress},
    Error,
};
use std::collections::BTreeSet;

pub struct VerifiedEvidence<'a> {
    pub owner: &'a str,
    pub curriculum_version: u32,
    pub kind: EvidenceKind<'a>,
}

pub enum EvidenceKind<'a> {
    Question { event_id: &'a str, attempt: &'a Attempt },
    Lesson(&'a str),
    Lab(&'a str),
    /// Only a fully reviewed final from the approved private exam form.
    /// Pending, mock, public bank and pilot results must never make this variant.
    ReviewedFinal { objective_points: f64, essay_points: f64 },
}

pub fn evaluate(
    caller: &Caller,
    curriculum_version: u32,
    policy: &Policy,
    curriculum: &Curriculum,
    evidence: &[VerifiedEvidence<'_>],
) -> Result<Eligibility, Error> {
    caller.require(Role::Learner)?;
    if curriculum_version == 0 {
        return Err(Error::Invalid);
    }
    let mut progress = Progress::default();
    let mut lessons = BTreeSet::new();
    let mut labs = BTreeSet::new();
    let mut best_final = None::<f64>;
    for event in evidence {
        if event.owner != caller.subject.as_str() || event.curriculum_version != curriculum_version {
            continue;
        }
        match &event.kind {
            EvidenceKind::Question { event_id, attempt } if attempt.official => {
                progress.record(&caller.subject, event_id, (**attempt).clone())?;
            }
            EvidenceKind::Question { .. } => {}
            EvidenceKind::Lesson(id) => {
                lessons.insert((*id).to_owned());
            }
            EvidenceKind::Lab(id) => {
                labs.insert((*id).to_owned());
            }
            EvidenceKind::ReviewedFinal { objective_points, essay_points } => {
                if !(0.0..=90.0).contains(objective_points) || !(0.0..=10.0).contains(essay_points) {
                    return Err(Error::Invalid);
                }
                let score = *objective_points + *essay_points;
                best_final = Some(best_final.map_or(score, |other| other.max(score)));
            }
        }
    }
    eligibility(policy, curriculum, &progress.events(&caller.subject), &lessons, &labs, best_final)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn policy() -> Policy {
        Policy { questions: 1, lab_percent: 100, exam_min: 80, gap_seconds: 86_400 }
    }
    fn curriculum() -> Curriculum {
        Curriculum {
            questions: [("q".into(), 5)].into(),
            critical: ["q".into()].into(),
            transfer_tasks: [("q".into(), ["applied-q".into()].into())].into(),
            lessons: ["l".into()].into(),
            labs: ["lab".into()].into(),
        }
    }
    fn attempt(session: &str, at: u64, task: Option<&str>) -> Attempt {
        Attempt {
            item: "q".into(), revision: 5, session: session.into(), at, correct: true,
            hint: false, official: true, transfer_task: task.map(str::to_owned),
        }
    }
    fn ev(kind: EvidenceKind<'_>) -> VerifiedEvidence<'_> {
        VerifiedEvidence { owner: "alice", curriculum_version: 2, kind }
    }

    #[test]
    fn user_revision_and_unverified_events_do_not_lend_credit() {
        let alice = Caller::learner("alice").unwrap();
        let other = attempt("later", 86_401, None);
        let local = Attempt { official: false, ..other.clone() };
        let first = attempt("first", 1, None);
        let events = [
            ev(EvidenceKind::Question { event_id: "1", attempt: &first }),
            ev(EvidenceKind::Question { event_id: "2", attempt: &local }),
            VerifiedEvidence { owner: "bob", ..ev(EvidenceKind::Question { event_id: "3", attempt: &other }) },
            VerifiedEvidence { curriculum_version: 1, ..ev(EvidenceKind::Lesson("l")) },
            VerifiedEvidence { owner: "bob", ..ev(EvidenceKind::Lab("lab")) },
            VerifiedEvidence { curriculum_version: 1, ..ev(EvidenceKind::ReviewedFinal { objective_points: 90.0, essay_points: 10.0 }) },
        ];
        let report = evaluate(&alice, 2, &policy(), &curriculum(), &events).unwrap();
        assert_eq!((report.mastered, report.lessons, report.labs, report.exam_passed, report.eligible),
                   (0, 0, 0, false, false));
    }

    #[test]
    fn verified_practice_with_transfer_is_not_enough_without_reviewed_exam() {
        let alice = Caller::learner("alice").unwrap();
        let first = attempt("first", 1, None);
        let later = attempt("later", 86_401, None);
        let transfer = attempt("transfer", 86_402, Some("applied-q"));
        let mut events = vec![
            ev(EvidenceKind::Question { event_id: "1", attempt: &first }),
            ev(EvidenceKind::Question { event_id: "1", attempt: &first }),
            ev(EvidenceKind::Question { event_id: "2", attempt: &later }),
            ev(EvidenceKind::Lesson("l")), ev(EvidenceKind::Lesson("l")), ev(EvidenceKind::Lab("lab")),
        ];
        assert_eq!(evaluate(&alice, 2, &policy(), &curriculum(), &events).unwrap().mastered, 0);
        events.push(ev(EvidenceKind::Question { event_id: "3", attempt: &transfer }));
        let report = evaluate(&alice, 2, &policy(), &curriculum(), &events).unwrap();
        assert_eq!((report.mastered, report.lessons, report.labs, report.eligible), (1, 1, 1, false));
        events.push(ev(EvidenceKind::ReviewedFinal { objective_points: 74.0, essay_points: 6.0 }));
        assert!(evaluate(&alice, 2, &policy(), &curriculum(), &events).unwrap().eligible);
    }

    #[test]
    fn invalid_scores_and_conflicting_replays_fail_closed() {
        let alice = Caller::learner("alice").unwrap();
        for (objective_points, essay_points) in [(90.01, 0.0), (70.0, 10.01), (70.0, f64::NAN)] {
            let event = ev(EvidenceKind::ReviewedFinal { objective_points, essay_points });
            assert_eq!(evaluate(&alice, 2, &policy(), &curriculum(), &[event]).unwrap_err(), Error::Invalid);
        }
        let first = attempt("first", 1, None);
        let later = attempt("later", 86_401, None);
        let events = [
            ev(EvidenceKind::Question { event_id: "1", attempt: &first }),
            ev(EvidenceKind::Question { event_id: "1", attempt: &later }),
        ];
        assert_eq!(evaluate(&alice, 2, &policy(), &curriculum(), &events).unwrap_err(), Error::Conflict);
        let reviewer = Caller::reviewer("alice").unwrap();
        assert_eq!(evaluate(&reviewer, 2, &policy(), &curriculum(), &[]).unwrap_err(), Error::Missing);
    }
}
