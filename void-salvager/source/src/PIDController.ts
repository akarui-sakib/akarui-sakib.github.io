// One per body axis. Limit integral when the actuator saturates.
export class PIDController {
  integral = 0;
  last?: number;
  output = 0;
  constructor(
    public kp = 3.6,
    public ki = 0.08,
    public kd = 0.08,
    public limit = 18,
  ) {}
  update(error: number, dt: number) {
    const derivative = (error - (this.last ?? error)) / dt;
    this.last = error;
    this.integral = Math.max(-0.8, Math.min(0.8, this.integral + error * dt));
    return (this.output = Math.max(
      -this.limit,
      Math.min(
        this.limit,
        this.kp * error + this.ki * this.integral + this.kd * derivative,
      ),
    ));
  }
  reset() {
    this.integral = this.output = 0;
    this.last = undefined;
  }
}
