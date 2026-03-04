import * as cliProgress from 'cli-progress';
import { ProgressExport } from './types';

export class ProgressDisplay {
  private bar: cliProgress.SingleBar | null = null;

  create(total: number): cliProgress.SingleBar {
    this.bar = new cliProgress.SingleBar({
      format: 'Progress |{bar}| {percentage}% | {value}/{total} | {duration_formatted} | ETA: {eta_formatted}',
      barCompleteChar: '\u2588',
      barIncompleteChar: '\u2591',
      hideCursor: true,
      clearOnComplete: false,
      stopOnComplete: true
    }, cliProgress.Presets.shades_classic);

    this.bar.start(total, 0);
    return this.bar;
  }

  update(value: number, activeStep?: string): void {
    if (this.bar) {
      const payload = activeStep ? { step: activeStep } : {};
      this.bar.update(value, payload);
    }
  }

  stop(): void {
    if (this.bar) {
      this.bar.stop();
      this.bar = null;
    }
  }

  displaySummary(progress: ProgressExport): void {
    console.log('\n' + '='.repeat(50));
    console.log('PROGRESS SUMMARY');
    console.log('='.repeat(50));
    console.log(`Progress: ${progress.current}/${progress.total} (${progress.percentComplete.toFixed(1)}%)`);
    console.log(`Elapsed: ${this.formatDuration(progress.elapsedTime)}`);
    console.log(`Estimated Remaining: ${this.formatDuration(progress.estimatedRemaining)}`);
    console.log(`Status: ${progress.current >= progress.total ? 'COMPLETE' : 'IN PROGRESS'}`);
    
    if (progress.startTime) {
      console.log(`Started: ${new Date(progress.startTime).toLocaleString()}`);
    }

    if (progress.activeStep) {
      console.log(`Current Step: ${progress.activeStep}`);
    }

    if (progress.steps.length > 0) {
      console.log(`\nCompleted Steps: ${progress.steps.length}`);
      progress.steps.slice(-5).forEach((step, index) => {
        const actualIndex = progress.steps.length - 5 + index;
        console.log(`  ${actualIndex + 1}. ${step.name} (${new Date(step.completedAt).toLocaleTimeString()})`);
      });
      if (progress.steps.length > 5) {
        console.log(`  ... and ${progress.steps.length - 5} more steps`);
      }
    }
    console.log('='.repeat(50) + '\n');
  }

  private formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }
}
