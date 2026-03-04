# CLI Progress Tracker

Track long-running operations with progress bars, time estimates, and step breakdown from your terminal.

## Features

- 📊 **Progress Bars** - Beautiful terminal progress bars with time estimates
- ⏱️ **Time Tracking** - Automatic elapsed time and ETA calculation
- 📝 **Named Steps** - Log and track individual steps in your workflow
- 💾 **Persistent State** - Progress persists between sessions
- 📤 **Export Data** - Export progress history to JSON
- 🎯 **Simple CLI** - Intuitive commands for all operations

## Installation

```bash
npm install -g cli-progress-tracker
```

Or run directly from the project directory:

```bash
npm install
npm run build
npm link
```

## Usage

### Basic Commands

#### Start Tracking

```bash
progress start --total 100
```

Start a new progress tracking session with a total of 100 units.

#### Increment Progress

```bash
progress increment
```

Increment progress by 1 (default).

```bash
progress increment --amount 5
```

Increment progress by a specific amount.

```bash
progress increment --amount 5 --show-bar
```

Increment and show the progress bar.

#### Set Specific Progress

```bash
progress set 50
```

Set progress directly to 50.

#### Record a Step

```bash
progress step "Compiling assets"
```

Record a completed named step.

```bash
progress step "Running tests" --increment 10
```

Record a step and also increment progress by 10.

#### Show Status

```bash
progress status
```

Display a detailed summary of current progress, including:
- Progress percentage
- Elapsed time
- Estimated time remaining
- Completed steps
- Active step

#### Export Data

```bash
progress export json
```

Export progress data to JSON (prints to stdout).

```bash
progress export json --output progress.json
```

Export to a file.

#### Reset

```bash
progress reset
```

Reset progress tracking to start fresh.

### Demo

```bash
progress demo
```

Run a demonstration of all features.

## Use Cases

### Data Processing Pipeline

```bash
# Start
progress start --total 1000

# Process files in a loop
for file in *.json; do
  # Process file...
  
  # Increment progress
  progress increment
done

# Check final status
progress status
```

### Build Process with Steps

```bash
# Start build tracking
progress start --total 4

# Step 1: Install dependencies
progress step "Installing dependencies" --increment 1

# Step 2: Compile
progress step "Compiling" --increment 1

# Step 3: Run tests
progress step "Running tests" --increment 1

# Step 4: Build
progress step "Building" --increment 1

# Show summary
progress status
```

### Backup Tracking

```bash
# Track file backup progress
progress start --total $(find /data -type f | wc -l)

find /data -type f -exec cp {} /backup \; -exec progress increment \;
```

## Output Examples

### Status Output

```
==================================================
PROGRESS SUMMARY
==================================================
Progress: 50/100 (50.0%)
Elapsed: 2m 30s
Estimated Remaining: 2m 30s
Status: IN PROGRESS
Started: 3/4/2026, 1:30:00 PM
Current Step: Processing batch 2

Completed Steps: 2
  1. Initialization (1:30:00 PM)
  2. First batch (1:31:15 PM)
==================================================
```

### Progress Bar

```
Progress |████████████░░░░░░░░░░░░░░░░░░░░░░░░░░| 40% | 40/100 | 0:00:15 | ETA: 0:00:22
```

## Persistent Storage

Progress state is automatically saved to `.progress-state.json` in your current working directory. This means:

- Progress persists across terminal sessions
- You can close and reopen the terminal
- Multiple scripts can update the same progress
- The state survives crashes

## Programmatic Usage

You can also use it as a library in your Node.js/TypeScript projects:

```typescript
import { ProgressTracker, ProgressDisplay } from 'cli-progress-tracker';

const tracker = new ProgressTracker();
const display = new ProgressDisplay();

// Start tracking
tracker.start(100);
const bar = display.create(100);

// Update progress
for (let i = 0; i <= 100; i++) {
  await doWork();
  tracker.increment(1);
  bar.update(i);
  
  if (i % 25 === 0) {
    tracker.step(`Completed ${i}%`);
  }
}

bar.stop();
display.displaySummary(tracker.getProgress());
```

## Requirements

- Node.js 16 or higher
- npm or yarn

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run in development
npm run dev

# Run demo
npm start demo
```

## License

MIT

## Author

PLAYALEGION
