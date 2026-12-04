#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{sync::OnceLock, time::Instant};
use tauri_audit_core as core;

static DATA: OnceLock<Vec<u32>> = OnceLock::new();

#[tauri::command]
fn checksum_one(id: u32) -> u32 {
    core::checksum(id)
}

#[tauri::command]
fn checksum_batch(ids: Vec<u32>) -> Result<Vec<u32>, String> {
    core::checksums(&ids).map_err(str::to_owned)
}

#[tauri::command]
fn allocation_workload(copy: bool) -> [u64; 2] {
    let data = DATA.get_or_init(core::fixture);
    let start = Instant::now();
    let checksum = core::allocation_workload(data, core::PASSES, copy);
    [u64::from(checksum), start.elapsed().as_micros().min(u128::from(u64::MAX)) as u64]
}

fn main() {
    // Exclude fixture creation from both timed variants.
    DATA.get_or_init(core::fixture);
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![checksum_one, checksum_batch, allocation_workload])
        .run(tauri::generate_context!())
        .expect("could not run Tauri audit lab");
}
