/** Whether the field's creatures are lingering (the earned boss's last wave): the field's stage timeout is off while it is. */

let holding = false;

export function setLingering(on: boolean): void {
  holding = on;
}

export function lingering(): boolean {
  return holding;
}
