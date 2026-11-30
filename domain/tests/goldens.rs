use practice_domain::assessment::{allocate, breakdown};

#[test]
fn rev5_score_contract() {
    for row in include_str!("../fixtures/scores.tsv").lines().filter(|r| !r.starts_with('#')) {
        let cols: Vec<_> = row.split_whitespace().collect();
        let number = |s: &str| s.parse::<f64>().ok();
        let rubric: Option<Vec<u8>> = (cols[2] != "-").then(|| cols[2].split(',').map(|s| s.parse().unwrap()).collect());
        let got = breakdown(number(cols[0]).unwrap(), cols[1].parse().unwrap(), rubric.as_deref()).unwrap();
        assert_eq!((Some(got.objective),got.essay,got.official()),(number(cols[3]),number(cols[4]),number(cols[5])), "{row}");
    }
}
#[test]
fn rev5_allocation_contract() {
    for row in include_str!("../fixtures/allocation.tsv").lines() {
        let parts: Vec<_> = row.split_whitespace().collect();
        let weights:Vec<u8>=parts[1].split(',').map(|s|s.parse().unwrap()).collect();
        let expected:Vec<u32>=parts[2].split(',').map(|s|s.parse().unwrap()).collect();
        assert_eq!(allocate(parts[0].parse().unwrap(),weights.try_into().unwrap()).unwrap().as_slice(),expected.as_slice());
    }
}

#[test]
fn review_uses_vietnam_day_boundary(){
    use practice_domain::knowledge::review_due;
    for row in include_str!("../fixtures/review.tsv").lines().filter(|r|!r.starts_with('#')){
        let v:Vec<u64>=row.split_whitespace().map(|s|s.parse().unwrap()).collect();
        assert_eq!(review_due(v[0],v[1]!=0,v[2]).unwrap(),(v[3],v[4],v[5]));
    }
}
