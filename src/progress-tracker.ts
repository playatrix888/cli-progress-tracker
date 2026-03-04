import * as fs from 'fs';
import * as path from 'path';
import { ProgressState, ProgressStep, ProgressExport } from './types';

const STATE_FILE = path.join(process.cwd(), '.progress-state.json');

export class ProgressTracker {
  private state: ProgressState = {
    total: 100,
    current: 0,
    startTime: null,
    steps: [],
    activeStep: null
  };

  constructor() {
    this.load();
  }

  start(total: number): void {
    this.state = {
      total,
      current: 0,
      startTime: new Date(),
      steps: [],
      activeStep: null
    };
    this.save();
  }

  increment(amount: number = 1): void {
    this.state.current = Math.min(this.state.current + amount, this.state.total);
    this.save();
  }

  setProgress(value: number): void {
    this.state.current = Math.max(0, Math.min(value, this.state.total));
    this.save();
  }

  step(name: string): void {
    const newStep: ProgressStep = {
      name,
      completedAt: new Date()
    };
    this.state.steps.push(newStep);
    this.state.activeStep = name;
    this.save();
  }

  getProgress(): ProgressExport {
    const elapsedTime = this.state.startTime
      ? Date.now() - this.state.startTime.getTime()
      : 0;

    const percentComplete = this.state.total > 0
      ? (this.state.current / this.state.total) * 100
      : 0;

    let estimatedRemaining = 0;
    if (this.state.startTime && this.state.current > 0) {
      const timePerUnit = elapsedTime / this.state.current;
      estimatedRemaining = timePerUnit * (this.state.total - this.state.current);
    }

    return {
      total: this.state.total,
      current: this.state.current,
      startTime: this.state.startTime?.toISOString() || null,
      steps: this.state.steps,
      activeStep: this.state.activeStep,
      elapsedTime,
      estimatedRemaining,
      percentComplete
    };
  }

  reset(): void {
    this.state = {
      total: 100,
      current: 0,
      startTime: null,
      steps: [],
      activeStep: null
    };
    this.save();
  }

  isComplete(): boolean {
    return this.state.current >= this.state.total;
  }

  private save(): void {
    try {
      fs.writeFileSync(STATE_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (error) {
      // Ignore save errors (e.g., no write permission)
    }
  }

  private load(): void {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const data = fs.readFileSync(STATE_FILE, 'utf-8');
        const loaded = JSON.parse(data);
        this.state = {
          total: loaded.total || 100,
          current: loaded.current || 0,
          startTime: loaded.startTime ? new Date(loaded.startTime) : null,
          steps: loaded.steps || [],
          activeStep: loaded.activeStep || null
        };
      }
    } catch (error) {
      // Start fresh if load fails
    }
  }
}
