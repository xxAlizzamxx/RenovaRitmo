#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, token, Address, BytesN, Env, Vec};

#[contracttype]
#[derive(Clone)]
pub struct Campaign {
    pub foundation: Address,
    pub collective: Address,
    pub asset: Address,
    pub budget: Vec<i128>,
    pub goal: i128,
    pub raised: i128,
    pub paid: i128,
    pub proofs: Vec<BytesN<32>>,
    pub pending: Option<BytesN<32>>,
}

#[contract]
pub struct Renova;

fn save(env: &Env, state: &Campaign) {
    let store = env.storage().instance();
    store.set(&1u32, state);
    store.extend_ttl(100_000, 500_000);
}

#[contractimpl]
impl Renova {
    // One immutable schedule per sealed project, denominated in stroops.
    pub fn __constructor(
        env: Env,
        foundation: Address,
        collective: Address,
        asset: Address,
        budget: Vec<i128>,
    ) {
        foundation.require_auth();
        assert!(foundation != collective && budget.len() > 0 && budget.len() <= 8);
        let mut goal = 0i128;
        for amount in budget.iter() {
            assert!(amount > 0);
            goal += amount;
        }
        save(
            &env,
            &Campaign {
                foundation,
                collective,
                asset,
                budget,
                goal,
                raised: 0,
                paid: 0,
                proofs: Vec::new(&env),
                pending: None,
            },
        );
    }

    pub fn status(env: Env) -> Campaign {
        env.storage().instance().get(&1u32).unwrap()
    }

    pub fn donate(env: Env, from: Address, amount: i128) {
        from.require_auth();
        let mut c = Self::status(env.clone());
        assert!(amount > 0 && amount <= c.goal - c.raised);
        token::Client::new(&env, &c.asset).transfer(
            &from,
            &env.current_contract_address(),
            &amount,
        );
        c.raised += amount;
        save(&env, &c);
    }

    pub fn submit(env: Env, index: u32, digest: BytesN<32>) {
        let mut c = Self::status(env.clone());
        c.collective.require_auth();
        assert!(index == c.proofs.len() && c.pending.is_none());
        assert!(c.raised - c.paid >= c.budget.get(index).unwrap());
        assert!(!c.proofs.contains(&digest));
        c.pending = Some(digest);
        save(&env, &c);
    }

    // Authorize the specific proof and index, never a blind next payment.
    pub fn review(env: Env, index: u32, digest: BytesN<32>, approve: bool) {
        let mut c = Self::status(env.clone());
        c.foundation.require_auth();
        assert!(index == c.proofs.len() && c.pending.take() == Some(digest.clone()));
        if approve {
            let amount = c.budget.get(index).unwrap();
            assert!(amount <= c.raised - c.paid);
            c.proofs.push_back(digest);
            c.paid += amount;
            save(&env, &c);
            token::Client::new(&env, &c.asset).transfer(
                &env.current_contract_address(),
                &c.collective,
                &amount,
            );
        } else {
            save(&env, &c);
        }
    }
}
