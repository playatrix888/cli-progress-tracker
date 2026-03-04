export interface ProgressStep {
  name: string;
  completedAt: Date;
}

export interface ProgressState {
  total: number;
  current: number;
  startTime: Date | null;
  steps: ProgressStep[];
  activeStep: string | null;
}

export interface ProgressExport {
  total: number;
  current: number;
  startTime: string | null;
  steps: ProgressStep[];
  activeStep: string | null;
  elapsedTime: number;
  estimatedRemaining: number;
  percentComplete: number;
}
