use practice_domain::assessment::breakdown;

#[test]
fn vinuni_pilot_matches_the_static_frontend_score_fixtures() {
    for row in include_str!("../fixtures/vinuni-scoring.tsv").lines() {
        let columns: Vec<_> = row.split('\t').collect();
        assert_eq!(columns.len(), 5);
        let right: f64 = columns[0].parse().unwrap();
        let rubric: Option<Vec<u8>> = (columns[1] != "-").then(|| {
            columns[1]
                .split(',')
                .map(|value| value.parse().unwrap())
                .collect()
        });
        let expected_objective: f64 = columns[2].parse().unwrap();
        let score = breakdown(right / 27.0 * 100.0, 90, rubric.as_deref()).unwrap();
        assert!((score.objective - expected_objective).abs() < 1e-10);
        for (actual, expected) in [(score.essay, columns[3]), (score.official(), columns[4])] {
            if expected == "-" {
                assert!(actual.is_none());
            } else {
                assert!((actual.unwrap() - expected.parse::<f64>().unwrap()).abs() < 1e-10);
            }
        }
    }
}
