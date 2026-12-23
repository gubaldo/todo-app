# M08 Airplane-Mode Test Script

Use this script unless your trainer provides a cohort-specific script. If a trainer script is
provided, use the trainer script and keep this file as reference. [confirm with trainer]

## Setup
- Device A: <fill in simulator/emulator/device name>
- Device B: <fill in simulator/emulator/device name>
- Same signed-in user on both devices: <email/test user>
- Starting state: both devices online, both showing the same to-do list
- App version/build: <dev build / commit SHA>

## Script

| # | Action | Device A expected | Device B expected | Pass? |
| --- | --- | --- | --- | --- |
| 1 | Open app on both devices while online. | Shows current to-do list. | Shows same to-do list. | [ ] |
| 2 | On Device A, create a to-do "Sync test A". | "Sync test A" appears. | "Sync test A" appears without manual refresh. | [ ] |
| 3 | Turn airplane mode ON on Device A (network fully off). | Device A shows offline state (or no network). | Device B remains online. | [ ] |
| 4 | On Device A, edit "Sync test A" to "Sync test A edited offline" (or create a new to-do "Offline item"). | Change appears immediately on Device A; UI shows pending/not-synced if indicator exists. | No change yet (Device A is offline). | [ ] |
| 5 | Confirm Device A still shows its local edit while offline. | Local edit is visible. | Still unchanged. | [ ] |
| 6 | Turn airplane mode OFF on Device A and wait for reconnect. | Device A reconnects; pending write syncs. | Receives the synced change. | [ ] |
| 7 | Compare final lists on both devices. | Shows same final data as Device B. | Shows same final data as Device A. | [ ] |

## Final check
- [ ] Both devices end with the same data after the network returns.
- [ ] No duplicate to-dos were created.
- [ ] No app crash occurred during offline/online transition.

## Evidence
- Screenshot/recording: Device A offline with local edit visible.
- Screenshot/recording: Device A and Device B after reconnect showing same final list.
- Notes: any mismatch, delay, or bug found on first run and how you fixed it.
