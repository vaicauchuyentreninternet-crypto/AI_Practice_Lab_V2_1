use std::collections::BTreeSet;

/// An empty response and a duplicated option both earn no credit.
pub fn exact_set(picked: &[String], correct: &[String]) -> bool {
    let choices: BTreeSet<_> = picked.iter().collect();
    !correct.is_empty()
        && choices.len() == picked.len()
        && picked.len() == correct.len()
        && choices == correct.iter().collect()
}

#[cfg(test)]
mod tests {
    use super::exact_set;

    #[test]
    fn multiple_choice_requires_the_complete_set() {
        let key = ["a".to_string(), "c".to_string()];
        assert!(exact_set(&[key[1].clone(), key[0].clone()], &key));
        assert!(!exact_set(&[], &key));
        assert!(!exact_set(&key[..1], &key));
        assert!(!exact_set(&[key[0].clone(), key[0].clone()], &key));
        assert!(!exact_set(&[key[0].clone(), "d".into()], &key));
    }
}
