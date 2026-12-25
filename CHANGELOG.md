# Changelog

Versions follow MAJOR.MINOR.PATCH: a new feature raises MINOR (1.1 → 1.2), a bug fix raises PATCH (1.1 → 1.1.1).

## v1.10.1 (2026-12-25)

- Lines in saved Simulink files are aligned to Simulink's port grid, so they are drawn straight.

## v1.10 (2026-12-25)

- Models can be saved as Simulink files: Save → **Simulink model (.slx)**, for R2022b or later. Blocks, positions, lines, variables, stop time and solver settings are written. Anything that Simulink handles differently is listed after saving, for example Fcn expressions with functions that Simulink's Fcn block does not have. Variables are written with their values, without formulas and comments.
- Opening Simulink files: the PID's integrator limits are now read. Simulink limits I·∫e dt and Simuwire ∫e dt, so the limits are divided by I.
- Opening Simulink files: a Zero-Order Hold without a stored sample time now gets Simulink's default, 1 s. The Fcn functions `sgn`, `power` and `hypot` are supported.
- 5 new tests (83 in total).

## v1.9 (2026-12-25)

- New block: **Random Number** (Sources), normally distributed noise with mean, variance, seed and sample time. The same seed always gives the same sequence. It is also read from Simulink files; the numbers themselves differ from Simulink's.
- New example: On-off control with sensor noise (Examples → On-off control), an RC circuit kept at 3 V while the sensor reads up to ±0.5 V wrong.
- 4 new tests (78 in total).

## v1.8.2 (2026-12-25)

- Scope windows can be resized from any edge or corner, not only the bottom right.
- The readout line at the bottom of a scope window is no longer cut off after resizing.

## v1.8.1 (2026-12-25)

Corrections to results that could be wrong without a warning:

- Automatic step size now follows the fastest mode of the whole model, closed loops included. Before, lightly damped systems with a high natural frequency could be inaccurate or appear unstable.
- Automatic step size now also follows the Pulse Generator, so fast PWM signals are simulated correctly, and pulse edges no longer shift by one step because of rounding.
- Zero-Order Hold and Unit Delay no longer skip samples when the sample time is not a multiple of the step size: they sample at the next step and a warning is shown. With several sample times, the automatic step is chosen to fit all of them.
- PID Controller: the I type in ideal form no longer adds the proportional term.
- Opening Simulink files: settings without an equivalent (limited Integrator, discrete-time PID, PID anti-windup mode and others) are listed after opening. Blocks with extra inputs, such as an Integrator with external reset or a 2DOF PID, are marked as unsupported instead of being simplified silently. Port counts are also read from the `PortCounts` element.

Also:

- Ctrl+Enter runs the simulation, because browsers may reserve Ctrl+T for a new tab. Ctrl+T still works where the browser allows it.
- The name of a Sum block is no longer crossed by a feedback line.
- JSZip is now included in `index.html`, so `.slx` files open offline too.
- 16 new tests (74 in total).

## v1.8 (2026-10-27)

- PID anti-windup simplified to match typical microcontroller code. The PID now has **Limit integrator (clamping)**, which keeps the integral of the error ∫e dt within its limits, before the integral gain, like `integral = constrain(integral, imin, imax)`, so the numbers in the code can be entered unchanged. It works on its own and does not need an output limit.
- The PID's Limit output option introduced in v1.7 is removed: the actuator limit is a Saturation block after the controller, like `output = constrain(output, umin, umax)`. When a Simulink model with a limited PID output is opened, a Saturation block with the same limits is added after the PID.
- The PI anti-windup example now drives a Saturation block (the actuator) and clamps the integral; its notes show how to choose the integrator limits and that a too-narrow limit leaves a steady-state error.
- Tests updated (58 in total), including one that checks the limits apply to ∫e dt and not to I·∫e dt.

## v1.7 (2026-10-26)

- PID Controller: new **Limit output** option with upper and lower limits, and **clamping anti-windup**, which stops the integrator while the output is at a limit and integrating would push it further. The limit fields appear in the dialog only when Limit output is on. Limits and the anti-windup mode are read from Simulink files; back-calculation, which Simuwire does not have, is read as no anti-windup.
- Saturation and the PID limits accept `inf` and `-inf`.
- New example: PI anti-windup (Examples → PID control), a PI with a limited output with and without clamping.
- Four new tests (56 in total): output limit, windup without anti-windup, clamping, and invalid limits.
- Roadmap: Arduino I/O blocks and code generation, and a Code block for writing controllers as C-like code.

## v1.6.1 (2026-10-26)

- Fixed the Continuous vs sampled PI example: the Control signal scope now compares the continuous PI output (input 1) with the DAC output of the sampled loop (input 2).

## v1.6 (2026-10-26)

- The digital vs continuous PI example is replaced by *Continuous vs sampled PI* (Examples → Sampled control), laid out like the usual lecture diagram: a continuous PI between two Zero-Order Holds, one on the measurement (ADC) and one on the controller output (DAC), next to the same PI in a continuous loop.
- New test: the ZOH + PI + ZOH loop matches the Forward Euler difference equation u[k] = Kp·e[k] + I[k], I[k+1] = I[k] + Ki·Ts·e[k], built from a Unit Delay, to machine precision (52 tests in total).

## v1.5 (2026-10-26)

- New example: digital vs continuous PI (Examples → Discrete control). The same PI gains run as a continuous controller and as a sampled controller built from a Zero-Order Hold, two Gains and a Unit Delay accumulator. Raising the sample time increases the overshoot, and at Ts = 2 the digital loop becomes unstable.
- Fixed: in Model variables, a `;` inside a `%` comment split the line and caused an error. Comments are now removed before the line is split.
- One new test for the comment fix (51 tests in total).

## v1.4.1 (2026-10-26)

- The Scope window no longer has a Fit button: double-click the plot to see the whole signal. The Fit button in the main toolbar stays.

## v1.4 (2026-10-26)

- Scope windows can be zoomed and panned: scroll to zoom around the pointer (over the time or value axis, only that axis zooms), drag with the left button to pan, and press **Fit** or double-click the plot to see the whole signal again. The zoom is kept when you run the simulation again, so you can compare runs at the same spot.

## v1.3.1 (2026-10-26)

- Blocks are drawn without a drop shadow, for a plainer look that also prints more cleanly.

## v1.3 (2026-10-26)

- New **Relay** block (Discontinuities) for on-off control: switch-on and switch-off points with hysteresis, and adjustable on and off output values. It is also read from Simulink `.slx` and `.mdl` files.
- New example: on-off temperature control of an oven with dead time (Examples → On-off control).
- Fixed: two error messages (negative transport delay, invalid Fcn expression) were shown in Turkish; they are now in English.
- Five new Relay tests (50 tests in total).

## v1.2 (2026-10-25)

- Opens `.slx` files saved by older Simulink releases (diagram stored in a single `blockdiagram.xml`, lines connected by block name).
- Opens classic `.mdl` text files, including newer `.mdl` files that embed the diagram as XML.

## v1.1.1 (2026-10-25)

- Fixed: Unit Delay now holds its initial condition for the first full sample period (it switched one sample too early).
- Added a block test suite (`tests/block_tests.js`, 45 tests covering every block).

## v1.1 (2026-10-25)

- Blocks can be resized: select a block and drag one of its corner handles. Ports and wires follow the new size; Sum blocks stay round.
- Help → About links to the GitHub repository.

## v1.0 (2026-10-25)

First public release.

- Browser-based block diagram editor with a Simulink-style block library, orthogonal wiring, branches, draggable wire segments, block flipping and undo
- 23 blocks, including PID Controller, Transfer Fcn, Transport Delay, Integrator, Sum, Gain and Scope
- Fixed-step ode4 (Runge–Kutta) and ode1 (Euler) solvers with automatic step selection
- Opens Simulink `.slx` files; saves models as timestamped `.json` files
- Fixed before release: a Sine Wave block connected to a Scope stopped the simulation
- Eight built-in examples, from second-order damping to PID tuning on a FOPDT process
- Black-and-white, print-friendly Scope
