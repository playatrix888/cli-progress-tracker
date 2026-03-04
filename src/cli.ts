#!/usr/bin/env node
import { Command } from 'commander';
import { ProgressTracker } from './progress-tracker';
import { ProgressDisplay } from './progress-display';

const program = new Command();
const tracker = new ProgressTracker();
const display = new ProgressDisplay();

program
  .name('progress')
  .description('Track long-running operations with progress bars and time estimates')
  .version('1.0.0');

program
  .command('start')
  .description('Start a new progress tracking session')
  .option('-t, --total <number>', 'Total units to track', '100')
  .action((options) => {
    const total = parseInt(options.total, 10);
    if (isNaN(total) || total <= 0) {
      console.error('Error: Total must be a positive number');
      process.exit(1);
    }
    tracker.start(total);
    console.log(`Progress tracking started: 0/${total}`);
    
    const bar = display.create(total);
    // Don't start the bar for simple start command
    bar.stop();
  });

program
  .command('increment')
  .description('Increment progress by one (or specified amount)')
  .option('-a, --amount <number>', 'Amount to increment', '1')
  .option('-s, --show-bar', 'Show progress bar', false)
  .action((options) => {
    const amount = parseInt(options.amount, 10);
    if (isNaN(amount) || amount <= 0) {
      console.error('Error: Amount must be a positive number');
      process.exit(1);
    }
    
    tracker.increment(amount);
    const progress = tracker.getProgress();
    
    if (options.showBar) {
      const bar = display.create(progress.total);
      const payload = progress.activeStep ? { step: progress.activeStep } : {};
      bar.update(progress.current, payload);
      bar.stop();
    }
    
    console.log(`Progress: ${progress.current}/${progress.total} (${progress.percentComplete.toFixed(1)}%)`);
    
    if (progress.activeStep) {
      console.log(`Current step: ${progress.activeStep}`);
    }
    
    if (tracker.isComplete()) {
      console.log('\n✓ Complete!');
    }
  });

program
  .command('set')
  .description('Set progress to a specific value')
  .argument('<value>', 'Progress value')
  .option('-s, --show-bar', 'Show progress bar', false)
  .action((value, options) => {
    const val = parseInt(value, 10);
    if (isNaN(val)) {
      console.error('Error: Value must be a number');
      process.exit(1);
    }
    
    tracker.setProgress(val);
    const progress = tracker.getProgress();
    
    if (options.showBar) {
      const bar = display.create(progress.total);
      const payload = progress.activeStep ? { step: progress.activeStep } : {};
      bar.update(progress.current, payload);
      bar.stop();
    }
    
    console.log(`Progress: ${progress.current}/${progress.total} (${progress.percentComplete.toFixed(1)}%)`);
    
    if (tracker.isComplete()) {
      console.log('\n✓ Complete!');
    }
  });

program
  .command('step')
  .description('Record a completed named step')
  .argument('<name>', 'Step name')
  .option('-a, --increment <number>', 'Also increment progress by amount', '0')
  .action((name, options) => {
    tracker.step(name);
    
    const increment = parseInt(options.increment, 10);
    if (increment > 0) {
      tracker.increment(increment);
    }
    
    const progress = tracker.getProgress();
    console.log(`Step completed: ${name}`);
    console.log(`Progress: ${progress.current}/${progress.total} (${progress.percentComplete.toFixed(1)}%)`);
  });

program
  .command('status')
  .description('Show current progress status')
  .action(() => {
    const progress = tracker.getProgress();
    display.displaySummary(progress);
  });

program
  .command('export')
  .description('Export progress data to JSON')
  .argument('<format>', 'Format (json)')
  .option('-o, --output <file>', 'Output file path')
  .action((format, options) => {
    if (format !== 'json') {
      console.error('Error: Only "json" format is currently supported');
      process.exit(1);
    }
    
    const progress = tracker.getProgress();
    const json = JSON.stringify(progress, null, 2);
    
    if (options.output) {
      const fs = require('fs');
      fs.writeFileSync(options.output, json, 'utf-8');
      console.log(`Exported to: ${options.output}`);
    } else {
      console.log(json);
    }
  });

program
  .command('reset')
  .description('Reset progress tracking')
  .action(() => {
    tracker.reset();
    console.log('Progress tracking reset');
  });

program
  .command('demo')
  .description('Run a demo of the progress tracker')
  .action(async () => {
    console.log('Running progress tracker demo...\n');
    
    tracker.start(50);
    const bar = display.create(50);
    
    for (let i = 1; i <= 50; i++) {
      await new Promise(resolve => setTimeout(resolve, 50));
      
      tracker.increment(1);
      const progress = tracker.getProgress();
      bar.update(progress.current);
      
      if (i % 10 === 0) {
        tracker.step(`Completed milestone ${i}`);
      }
    }
    
    bar.stop();
    
    const finalProgress = tracker.getProgress();
    display.displaySummary(finalProgress);
  });

program.parse();
